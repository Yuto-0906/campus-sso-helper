import Foundation
import StoreKit

enum TipTier: String, CaseIterable, Sendable {
    case small
    case medium
    case large

    var productID: String {
        switch self {
        case .small:
            return "jp.yuto.campusssohelper.tip.small"
        case .medium:
            return "jp.yuto.campusssohelper.tip.medium"
        case .large:
            return "jp.yuto.campusssohelper.tip.large"
        }
    }

    var fallbackPrice: String {
        switch self {
        case .small:
            return "¥160"
        case .medium:
            return "¥300"
        case .large:
            return "¥500"
        }
    }

    static var allProductIDs: [String] {
        allCases.map(\.productID)
    }
}

@MainActor
final class PurchaseManager {
    private(set) var productsByTier: [TipTier: Product] = [:]
    private(set) var isPurchasing = false
    private(set) var activeTier: TipTier?
    private(set) var statusMessage = ""
    private(set) var statusKind: String = "info"

    var onStateChange: (() -> Void)?

    private var updatesTask: Task<Void, Never>?

    deinit {
        updatesTask?.cancel()
    }

    func start() {
        if updatesTask == nil {
            updatesTask = Task { [weak self] in
                for await result in Transaction.updates {
                    guard let self else { return }
                    await self.handleTransactionUpdate(result)
                }
            }
        }
        Task { [weak self] in
            await self?.loadProducts()
        }
    }

    func loadProducts() async {
        do {
            let loaded = try await Product.products(for: TipTier.allProductIDs)
            var mapped: [TipTier: Product] = [:]
            for tier in TipTier.allCases {
                if let product = loaded.first(where: { $0.id == tier.productID }) {
                    mapped[tier] = product
                }
            }
            productsByTier = mapped
            notifyStateChanged()
        } catch {
            notifyStateChanged()
        }
    }

    func displayPrice(for tier: TipTier) -> String {
        productsByTier[tier]?.displayPrice ?? tier.fallbackPrice
    }

    func purchase(tier: TipTier) async {
        guard !isPurchasing else { return }
        isPurchasing = true
        activeTier = tier
        statusKind = "info"
        statusMessage = "App Storeに接続しています…"
        notifyStateChanged()

        defer {
            isPurchasing = false
            activeTier = nil
            notifyStateChanged()
        }

        if productsByTier[tier] == nil {
            await loadProducts()
        }
        guard let product = productsByTier[tier] else {
            statusKind = "error"
            statusMessage = "応援チップを読み込めませんでした。通信状況を確認してもう一度お試しください。"
            return
        }

        do {
            let result = try await product.purchase()
            switch result {
            case .success(let verification):
                let transaction = try checkVerified(verification)
                await transaction.finish()
                statusKind = "success"
                statusMessage = "応援ありがとうございます！いただいたお気持ちは開発と維持に大切に使います。"
            case .userCancelled:
                statusKind = "info"
                statusMessage = ""
            case .pending:
                statusKind = "info"
                statusMessage = "購入の承認待ちです。承認後に完了します。"
            @unknown default:
                statusKind = "error"
                statusMessage = "購入処理を完了できませんでした。"
            }
        } catch {
            statusKind = "error"
            statusMessage = "応援の送信に失敗しました。時間をおいて再度お試しください。"
        }
    }

    func webStatePayload() -> [String: Any] {
        var tiers: [String: Any] = [:]
        for tier in TipTier.allCases {
            tiers[tier.rawValue] = [
                "price": displayPrice(for: tier),
                "available": productsByTier[tier] != nil
            ]
        }
        return [
            "tiers": tiers,
            "isPurchasing": isPurchasing,
            "activeTier": activeTier?.rawValue ?? NSNull(),
            "statusMessage": statusMessage,
            "statusKind": statusKind
        ]
    }

    private func handleTransactionUpdate(_ result: VerificationResult<Transaction>) async {
        do {
            let transaction = try checkVerified(result)
            if TipTier.allProductIDs.contains(transaction.productID) {
                await transaction.finish()
                statusKind = "success"
                statusMessage = "応援ありがとうございます！いただいたお気持ちは開発と維持に大切に使います。"
                notifyStateChanged()
            }
        } catch {
            // Ignore unverified transactions.
        }
    }

    private func checkVerified<T>(_ result: VerificationResult<T>) throws -> T {
        switch result {
        case .unverified:
            throw StoreError.failedVerification
        case .verified(let safe):
            return safe
        }
    }

    private func notifyStateChanged() {
        onStateChange?()
    }
}

enum StoreError: Error {
    case failedVerification
}
