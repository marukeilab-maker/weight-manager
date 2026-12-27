import WidgetKit
import SwiftUI

// MARK: - 共有データ

private let appGroup = "group.com.marukeilab.kotarodiet"
private let dataKey = "kotaro_widget_data"

/// App Group 経由で受け取る、表示用に整形済みのデータ。
struct KotaroData: Codable {
    var hasData: Bool = false
    var weight: Double = 0
    var weightDelta: Double = 0      // 前回比（マイナス＝減）
    var goalWeight: Double = 0
    var remainingKg: Double = 0      // 目標まで（0以上）
    var progress: Double = 0         // 目標への進捗 0..1
    var calTarget: Int = 0
    var calIntake: Int = 0
    var calRemaining: Int = 0        // 目標まで残りkcal（マイナス＝オーバー）
    var dateLabel: String = ""

    static func load() -> KotaroData {
        guard
            let suite = UserDefaults(suiteName: appGroup),
            let json = suite.string(forKey: dataKey),
            let data = json.data(using: .utf8),
            let decoded = try? JSONDecoder().decode(KotaroData.self, from: data)
        else {
            return KotaroData()
        }
        return decoded
    }
}

// MARK: - Timeline

struct KotaroEntry: TimelineEntry {
    let date: Date
    let data: KotaroData
}

struct KotaroProvider: TimelineProvider {
    func placeholder(in context: Context) -> KotaroEntry {
        KotaroEntry(date: Date(), data: sampleData)
    }

    func getSnapshot(in context: Context, completion: @escaping (KotaroEntry) -> Void) {
        let data = context.isPreview ? sampleData : KotaroData.load()
        completion(KotaroEntry(date: Date(), data: data))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<KotaroEntry>) -> Void) {
        let entry = KotaroEntry(date: Date(), data: KotaroData.load())
        // 日付が変わる頃に自動更新されるよう、1時間ごとに更新を要求
        let next = Calendar.current.date(byAdding: .hour, value: 1, to: Date()) ?? Date().addingTimeInterval(3600)
        completion(Timeline(entries: [entry], policy: .after(next)))
    }

    private var sampleData: KotaroData {
        KotaroData(hasData: true, weight: 68.6, weightDelta: -0.2, goalWeight: 65.0,
                   remainingKg: 3.6, progress: 0.52, calTarget: 1800, calIntake: 1570,
                   calRemaining: 230, dateLabel: "12/27")
    }
}

// MARK: - 配色

private let brandOrange = Color(red: 0.98, green: 0.56, blue: 0.23)
private let brandPink = Color(red: 0.95, green: 0.33, blue: 0.55)
private let brandGradient = LinearGradient(colors: [brandOrange, brandPink],
                                           startPoint: .leading, endPoint: .trailing)

// MARK: - 部品

/// 前回比（↓0.2kg など）
private struct DeltaLabel: View {
    let delta: Double
    var body: some View {
        if abs(delta) < 0.05 {
            Text("±0.0kg").font(.caption2).fontWeight(.bold).foregroundStyle(.secondary)
        } else {
            let down = delta < 0
            Text("\(down ? "↓" : "↑")\(String(format: "%.1f", abs(delta)))kg 前回比")
                .font(.caption2).fontWeight(.bold)
                .foregroundStyle(down ? Color.green : Color.red)
        }
    }
}

/// 体重＋目標進捗のブロック（小・中で共用）
private struct WeightBlock: View {
    let data: KotaroData
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack(alignment: .firstTextBaseline, spacing: 2) {
                Text(String(format: "%.1f", data.weight))
                    .font(.system(size: 32, weight: .black, design: .rounded))
                    .foregroundStyle(.primary)
                Text("kg").font(.caption).fontWeight(.bold).foregroundStyle(.secondary)
            }
            DeltaLabel(delta: data.weightDelta)
            Spacer(minLength: 2)
            ProgressView(value: min(max(data.progress, 0), 1))
                .tint(brandPink)
                .scaleEffect(x: 1, y: 1.4, anchor: .center)
            Text("目標まで \(String(format: "%.1f", data.remainingKg))kg")
                .font(.caption2).fontWeight(.bold).foregroundStyle(.secondary)
        }
    }
}

/// カロリー残りリング（中サイズ用）
private struct CalorieRing: View {
    let data: KotaroData
    var body: some View {
        let ratio = data.calTarget > 0 ? min(Double(data.calIntake) / Double(data.calTarget), 1) : 0
        let over = data.calRemaining < 0
        VStack(spacing: 4) {
            ZStack {
                Circle().stroke(Color.gray.opacity(0.18), lineWidth: 9)
                Circle()
                    .trim(from: 0, to: ratio)
                    .stroke(over ? AnyShapeStyle(Color.red) : AnyShapeStyle(brandGradient),
                            style: StrokeStyle(lineWidth: 9, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                VStack(spacing: 0) {
                    Text(over ? "オーバー" : "あと")
                        .font(.system(size: 9)).fontWeight(.bold).foregroundStyle(.secondary)
                    Text("\(abs(data.calRemaining))")
                        .font(.system(size: 20, weight: .black, design: .rounded))
                        .foregroundStyle(over ? Color.red : .primary)
                    Text("kcal").font(.system(size: 9)).fontWeight(.bold).foregroundStyle(.secondary)
                }
            }
            Text("目標 \(data.calTarget)kcal")
                .font(.system(size: 9)).fontWeight(.bold).foregroundStyle(.secondary)
        }
    }
}

/// 記録がまだ無いとき
private struct EmptyBlock: View {
    var body: some View {
        VStack(spacing: 6) {
            Text("🐱").font(.system(size: 34))
            Text("記録して\nはじめよう").font(.caption).fontWeight(.bold)
                .multilineTextAlignment(.center).foregroundStyle(.secondary)
        }
    }
}

// MARK: - レイアウト

struct KotaroWidgetEntryView: View {
    @Environment(\.widgetFamily) var family
    var entry: KotaroProvider.Entry

    var body: some View {
        Group {
            switch family {
            case .systemMedium: mediumView
            default: smallView
            }
        }
        .containerBackgroundCompat()
    }

    // 小：体重＋目標＋こたろう
    private var smallView: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text("🐱").font(.title3)
                Spacer()
                if !entry.data.dateLabel.isEmpty {
                    Text(entry.data.dateLabel).font(.caption2).fontWeight(.bold).foregroundStyle(.secondary)
                }
            }
            Spacer(minLength: 6)
            if entry.data.hasData {
                WeightBlock(data: entry.data)
            } else {
                HStack { Spacer(); EmptyBlock(); Spacer() }
            }
        }
        .padding(14)
    }

    // 中：体重の進捗＋今日のカロリー残り
    private var mediumView: some View {
        HStack(spacing: 14) {
            VStack(alignment: .leading, spacing: 0) {
                HStack(spacing: 4) {
                    Text("🐱").font(.body)
                    Text("こたろうダイエット").font(.caption2).fontWeight(.black).foregroundStyle(brandPink)
                    Spacer()
                }
                Spacer(minLength: 6)
                if entry.data.hasData {
                    WeightBlock(data: entry.data)
                } else {
                    EmptyBlock()
                }
            }
            if entry.data.hasData && entry.data.calTarget > 0 {
                Divider()
                CalorieRing(data: entry.data).frame(width: 96)
            }
        }
        .padding(14)
    }
}

// iOS17+ は containerBackground が必須。古い環境では従来の背景。
private extension View {
    @ViewBuilder
    func containerBackgroundCompat() -> some View {
        if #available(iOS 17.0, *) {
            self.containerBackground(for: .widget) { Color(.systemBackground) }
        } else {
            self.background(Color(.systemBackground))
        }
    }
}

// MARK: - Widget 本体

struct KotaroWidget: Widget {
    let kind: String = "KotaroWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: KotaroProvider()) { entry in
            KotaroWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("こたろうダイエット")
        .description("体重の進捗と今日のカロリーをホーム画面で確認できます。")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

@main
struct KotaroWidgetBundle: WidgetBundle {
    var body: some Widget {
        KotaroWidget()
    }
}
