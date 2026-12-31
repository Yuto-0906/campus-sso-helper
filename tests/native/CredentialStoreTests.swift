import Foundation
import Security

private final class MockKeychainStore: KeychainStore {
    var exists: Bool
    var deleteCallCount = 0

    init(exists: Bool) {
        self.exists = exists
    }

    func delete(query: CFDictionary) -> OSStatus {
        deleteCallCount += 1
        if exists {
            exists = false
            return errSecSuccess
        }
        return errSecItemNotFound
    }
}

@main
struct CredentialStoreTests {
    static func main() throws {
        // 1. Mock verification (delete-only behavior)
        let mock = MockKeychainStore(exists: true)
        let mockStore = CredentialStore(store: mock, service: "jp.yuto.campusssohelper.tests.mock")
        let firstMockRemoved = try mockStore.purgeLegacyPassword()
        let secondMockRemoved = try mockStore.purgeLegacyPassword()
        precondition(firstMockRemoved == true)
        precondition(secondMockRemoved == false)
        precondition(mock.deleteCallCount == 2)

        // 2. Real Keychain cleanup verification for legacy 2.2.x item
        let service = "jp.yuto.campusssohelper.tests.\(UUID().uuidString)"
        let account = "microsoft-password"
        let seedQuery: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account,
            kSecValueData as String: Data("legacy-fixture".utf8)
        ]
        SecItemDelete(seedQuery as CFDictionary)
        let addStatus = SecItemAdd(seedQuery as CFDictionary, nil)
        precondition(addStatus == errSecSuccess)

        let store = CredentialStore(service: service, account: account)
        let firstRemoved = try store.purgeLegacyPassword()
        let secondRemoved = try store.purgeLegacyPassword()
        precondition(firstRemoved == true)
        precondition(secondRemoved == false)

        let checkStatus = SecItemCopyMatching([
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: account
        ] as CFDictionary, nil)
        precondition(checkStatus == errSecItemNotFound)

        print("PASS: legacy Keychain purge only (no read/write API)")
    }
}
