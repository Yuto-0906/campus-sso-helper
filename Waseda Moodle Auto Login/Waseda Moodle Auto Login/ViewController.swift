import SafariServices
import UIKit
import WebKit

class ViewController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {

    @IBOutlet var webView: WKWebView!

    private let extensionBundleIdentifier = "jp.yuto.campusssohelper.Extension"
    private let purchaseManager = PurchaseManager()

    override func viewDidLoad() {
        super.viewDidLoad()

        view.backgroundColor = .systemGroupedBackground
        configureWebViewLayout()

        webView.navigationDelegate = self
        webView.scrollView.isScrollEnabled = true
        webView.configuration.userContentController.add(self, name: "controller")
        webView.loadFileURL(
            Bundle.main.url(forResource: "Main", withExtension: "html")!,
            allowingReadAccessTo: Bundle.main.resourceURL!
        )

        purchaseManager.onStateChange = { [weak self] in
            self?.syncTipStateToWebView()
        }
        purchaseManager.start()
    }

    private func configureWebViewLayout() {
        webView.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.deactivate(view.constraints.filter { constraint in
            constraint.firstItem === webView || constraint.secondItem === webView
        })
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.topAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        syncTipStateToWebView()
    }

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.allow)
            return
        }

        if url.scheme == "campus-sso-helper" {
            handleAppAction(url)
            decisionHandler(.cancel)
            return
        }

        if navigationAction.navigationType == .linkActivated,
           let scheme = url.scheme?.lowercased(),
           scheme == "http" || scheme == "https" {
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
            return
        }

        decisionHandler(.allow)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let action = message.body as? String else { return }
        handleActionName(action)
    }

    private func handleAppAction(_ url: URL) {
        handleActionName(url.host ?? "")
    }

    private func handleActionName(_ action: String) {
        switch action {
        case "extension-settings":
            openExtensionSettings()
        case "app-settings":
            openAppSettings()
        case "tip-small":
            Task { [weak self] in
                await self?.purchaseManager.purchase(tier: .small)
            }
        case "tip-medium":
            Task { [weak self] in
                await self?.purchaseManager.purchase(tier: .medium)
            }
        case "tip-large":
            Task { [weak self] in
                await self?.purchaseManager.purchase(tier: .large)
            }
        default:
            break
        }
    }

    private func syncTipStateToWebView() {
        guard let data = try? JSONSerialization.data(withJSONObject: purchaseManager.webStatePayload()),
              let json = String(data: data, encoding: .utf8) else {
            return
        }
        webView.evaluateJavaScript("window.wasePlusSetTipState && window.wasePlusSetTipState(\(json));")
    }

    private func openExtensionSettings() {
        if #available(iOS 26.2, *) {
            SFSafariSettings.openExtensionsSettings(forIdentifiers: [extensionBundleIdentifier]) { [weak self] error in
                if error != nil {
                    DispatchQueue.main.async {
                        self?.openAppSettings()
                    }
                }
            }
            return
        }
        openAppSettings()
    }

    private func openAppSettings() {
        guard let settingsURL = URL(string: UIApplication.openSettingsURLString) else { return }
        UIApplication.shared.open(settingsURL)
    }
}
