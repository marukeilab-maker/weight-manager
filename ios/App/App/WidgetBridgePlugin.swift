import Foundation
import Capacitor
import WidgetKit

/// Web（localStorage）側の集計結果を App Group の UserDefaults に書き込み、
/// ホーム画面ウィジェットを再描画するためのネイティブ橋渡しプラグイン。
///
/// JS からは `WidgetBridge.update({ json })` で呼ぶ。JSON 文字列は表示用に
/// 整形済みの値（体重・前回比・目標まで・進捗・今日のカロリーなど）が入る。
@objc(WidgetBridgePlugin)
public class WidgetBridgePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "WidgetBridgePlugin"
    public let jsName = "WidgetBridge"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise)
    ]

    // メインアプリとウィジェットで共有する App Group
    static let appGroup = "group.com.marukeilab.kotarodiet"
    static let dataKey = "kotaro_widget_data"

    @objc func update(_ call: CAPPluginCall) {
        let json = call.getString("json") ?? ""
        if let suite = UserDefaults(suiteName: WidgetBridgePlugin.appGroup) {
            suite.set(json, forKey: WidgetBridgePlugin.dataKey)
        }
        if #available(iOS 14.0, *) {
            WidgetCenter.shared.reloadAllTimelines()
        }
        call.resolve()
    }
}
