import UIKit
import Capacitor

// iOS 26/27 以降で必須になった UIScene ライフサイクルに対応するためのシーンデリゲート。
// ウインドウは Info.plist の UISceneStoryboardFile = Main により UIKit が
// Main.storyboard から自動生成し、この window プロパティへ割り当てる。
//
// URL / ユニバーサルリンクの受け渡しと起動時の capacitor シーン通知は、
// Capacitor 8 の SceneDelegateProxy（共有インスタンス）へ委譲する。
// （SceneDelegateProxy は open ではなく継承できないため、委譲する）
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene,
               willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
