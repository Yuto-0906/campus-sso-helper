import Combine
import Foundation
import StoreKit

enum PurchaseOutcome: Equatable {
    case purchased
    case cancelled
    case pending
    case unavailable
    case failed(String)
}

enum RestoreOutcome: Equatable {
    case restored(adFree: Bool)
    case cancelled
    case failed(String)
}

/// 広告を非表示にする買い切りの購入状態を管理する。
@MainActor
final class PurchaseManager: ObservableObject {
    /// App Store Connectで作成する非消耗型のプロダクトID。
    static let adFreeProductID = "jp.yuto.campusssohelper.removeads"

    @Published private(set) var isAdFree = false
    @Published private(set) var displayPrice: String?
    @Published private(set) var isBusy = false
    @Published private(set) var hasResolvedEntitlement = false

    private var updatesTask: Task<Void, Never>?
    private var didStart = false

    func start() {
        guard !didStart else { return }
        didStart = true

        updatesTask = Task { [weak self] in
            for await result in Transaction.updates {
                guard let self = self else { return }
                await self.handle(transactionResult: result)
            }
        }
        Task { [weak self] in
            await self?.refreshEntitlements()
        }
        Task { [weak self] in
            await self?.loadProduct()
        }
    }

    func purchase() async -> PurchaseOutcome {
        guard !isBusy else {
            return .failed("購入処理中です。しばらくお待ちください。")
        }
        isBusy = true
        defer { isBusy = false }

        do {
            let products = try await Product.products(for: [Self.adFreeProductID])
            guard let product = products.first else {
                return .unavailable
            }
            displayPrice = product.displayPrice

            let result = try await product.purchase()
            switch result {
            case .success(let verification):
                switch verification {
                case .verified(let transaction):
                    await transaction.finish()
                    await refreshEntitlements()
                    if isAdFree {
                        return .purchased
                    }
                    return .failed("購入の確認が完了しませんでした。しばらくしてから再度お試しください。")
                case .unverified:
                    return .failed("購入の確認が完了しませんでした。しばらくしてから再度お試しください。")
                }
            case .userCancelled:
                return .cancelled
            case .pending:
                return .pending
            @unknown default:
                return .failed("購入を完了できませんでした。")
            }
        } catch {
            return .failed("購入を完了できませんでした。通信状態を確認して再度お試しください。")
        }
    }

    func restore() async -> RestoreOutcome {
        guard !isBusy else {
            return .failed("購入の確認中です。しばらくお待ちください。")
        }
        isBusy = true
        defer { isBusy = false }

        do {
            try await AppStore.sync()
            await refreshEntitlements()
            return .restored(adFree: isAdFree)
        } catch let error as StoreKitError {
            if case .userCancelled = error {
                return .cancelled
            }
            return .failed("購入の復元を完了できませんでした。通信状態を確認して再度お試しください。")
        } catch {
            return .failed("購入の復元を完了できませんでした。通信状態を確認して再度お試しください。")
        }
    }

    private func refreshEntitlements() async {
        var owned = false
        for await result in Transaction.currentEntitlements {
            guard case .verified(let transaction) = result else { continue }
            guard transaction.productID == Self.adFreeProductID, transaction.revocationDate == nil else {
                continue
            }
            owned = true
        }
        isAdFree = owned
        hasResolvedEntitlement = true
    }

    private func loadProduct() async {
        do {
            let products = try await Product.products(for: [Self.adFreeProductID])
            displayPrice = products.first?.displayPrice
        } catch {
            displayPrice = nil
        }
    }

    private func handle(transactionResult: VerificationResult<Transaction>) async {
        guard case .verified(let transaction) = transactionResult else { return }
        guard transaction.productID == Self.adFreeProductID else { return }
        await transaction.finish()
        await refreshEntitlements()
    }
}
