import Foundation
import Security

protocol KeychainStore {
    func delete(query: CFDictionary) -> OSStatus
}

struct SystemKeychainStore: KeychainStore {
    func delete(query: CFDictionary) -> OSStatus {
        SecItemDelete(query)
    }
}

enum CredentialStoreError: Error, LocalizedError {
    case keychainFailure(OSStatus)

    var errorDescription: String? {
        switch self {
        case .keychainFailure(let status):
            return "Keychain error: \(status)"
        }
    }
}

/// Removes legacy Microsoft passwords saved by older versions of WasePlus.
/// Version 2.3.0+ never stores or reads credentials; authentication is delegated to Apple Passwords / Face ID.
struct CredentialStore {
    static let defaultService = "jp.yuto.campusssohelper.credentials"
    static let defaultAccount = "microsoft-password"

    private let store: KeychainStore
    private let service: String
    private let account: String

    init(
        store: KeychainStore = SystemKeychainStore(),
        service: String = CredentialStore.defaultService,
        account: String = CredentialStore.defaultAccount
    ) {
        self.store = store
        self.service = service
        self.account = account
    }

    /// Deletes any legacy Keychain entry left by versions earlier than 2.3.0.
    /// Returns true if an item was removed, or false if no item was stored.
    @discardableResult
    func purgeLegacyPassword() throws -> Bool {
        let status = store.delete(query: baseQuery() as CFDictionary)
        if status == errSecSuccess {
            return true
        }
        if status == errSecItemNotFound {
            return false
        }
        throw CredentialStoreError.keychainFailure(status)
    }

    private func baseQuery() -> [String: Any] {
        [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account
        ]
    }
}
