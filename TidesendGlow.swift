// TidesendGlow.swift
// SwiftUI edge-glow study for a "Lift to pay" payment flow. iOS 17+.
// Drop into a project and run TidesendGlowDemo() as the root view.

import SwiftUI

// MARK: - Themes (the clip cycles through four of these)

enum GlowTheme: CaseIterable {
    case blue, coral, turquoise, white

    /// [primary, secondary, highlight]
    var colors: [Color] {
        switch self {
        case .blue:      [Color(hex: 0x3B82F6), Color(hex: 0x8B5CF6), Color(hex: 0xDCE8FF)]
        case .coral:     [Color(hex: 0xFF7A59), Color(hex: 0xFF3D81), Color(hex: 0xFFD2A8)]
        case .turquoise: [Color(hex: 0x14F1D0), Color(hex: 0x0E9F9A), Color(hex: 0xD6FFF6)]
        case .white:     [Color(hex: 0xF2F4F8), Color(hex: 0x9AA3B2), .white]
        }
    }
    var check: Color {
        switch self {
        case .blue: Color(hex: 0x55D6FF)
        case .coral: Color(hex: 0xFFB020)
        case .turquoise: Color(hex: 0x2CF0D0)
        case .white: .white
        }
    }
    var next: GlowTheme {
        let all = Self.allCases
        return all[(all.firstIndex(of: self)! + 1) % all.count]
    }
}

extension Color {
    init(hex: UInt32) {
        self.init(.sRGB,
                  red: Double((hex >> 16) & 0xFF) / 255,
                  green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255)
    }
}

// MARK: - Edge glow: three blurred strokes (wide/soft -> thin/crisp) with a slowly rotating gradient

struct EdgeGlow: View {
    let colors: [Color]
    var intensity: Double          // 0...1
    var cornerRadius: CGFloat = 55 // match the device corner radius

    private let layers: [(width: CGFloat, blur: CGFloat, opacity: Double)] = [
        (34, 26, 0.55), (14, 10, 0.75), (3, 1.5, 0.95)
    ]

    var body: some View {
        TimelineView(.animation) { tl in
            let t = tl.date.timeIntervalSinceReferenceDate
            let angle = Angle.degrees((t.truncatingRemainder(dividingBy: 10) / 10) * 360)
            let gradient = AngularGradient(colors: colors + [colors[0]], center: .center, angle: angle)

            ZStack {
                ForEach(Array(layers.enumerated()), id: \.offset) { _, l in
                    RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                        .strokeBorder(gradient, lineWidth: l.width)
                        .blur(radius: l.blur)
                        .opacity(l.opacity * intensity)
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
        }
        .allowsHitTesting(false)
        .ignoresSafeArea()
    }
}

// MARK: - Light pool under the "Lift to pay" control

struct BottomPool: View {
    let colors: [Color]
    var lift: Double // 0...1 drag progress; the pool rises and brightens with it

    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .bottom) {
                EllipticalGradient(
                    colors: [colors[0].opacity(0.85), colors[1].opacity(0.35), .clear],
                    center: .bottom, startRadiusFraction: 0, endRadiusFraction: 0.95)
                    .frame(height: g.size.height * (0.24 + 0.34 * lift))
                    .blur(radius: 22)

                // bright "floor" line hugging the bottom edge
                Ellipse()
                    .fill(colors[2].opacity(0.55 + 0.35 * lift))
                    .frame(width: g.size.width * 0.8, height: 26)
                    .blur(radius: 22)
                    .offset(y: 18)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
        }
        .allowsHitTesting(false)
        .ignoresSafeArea()
    }
}

// MARK: - Lift-to-pay control

struct LiftToPay: View {
    let theme: GlowTheme
    @Binding var lift: Double
    var onComplete: () -> Void

    private let travel: CGFloat = 230
    @State private var armed = false

    var body: some View {
        VStack(spacing: 14) {
            Text(armed ? "Let go to pay" : "Lift to pay")
                .font(.caption.weight(.medium))
                .foregroundStyle(.white.opacity(0.6))
                .contentTransition(.opacity)

            Circle()
                .fill(.white.opacity(0.92))
                .frame(width: 52, height: 52)
                .overlay(Image(systemName: "arrow.up").font(.headline).foregroundStyle(.black))
                .shadow(color: theme.colors[0].opacity(0.6 * (0.3 + lift)), radius: 18 + 14 * lift)
                .scaleEffect(1 + 0.08 * lift)
                .offset(y: -lift * travel)
                .gesture(
                    DragGesture()
                        .onChanged { v in
                            lift = min(max(-v.translation.height / travel, 0), 1)
                            let nowArmed = lift > 0.8
                            if nowArmed != armed { withAnimation(.easeOut(duration: 0.15)) { armed = nowArmed } }
                        }
                        .onEnded { _ in
                            if armed { onComplete() }
                            withAnimation(.spring(response: 0.45, dampingFraction: 0.75)) {
                                lift = 0; armed = false
                            }
                        }
                )
        }
        .sensoryFeedback(.impact(weight: .medium), trigger: armed)
        .padding(.bottom, 44)
    }
}

// MARK: - Screens

enum Phase { case review, sending, done }

struct TidesendGlowDemo: View {
    @State private var phase: Phase = .review
    @State private var theme: GlowTheme = .blue
    @State private var lift: Double = 0
    @State private var amount: Double = 640

    var body: some View {
        ZStack {
            Color.black.ignoresSafeArea()

            switch phase {
            case .review:  review.transition(.opacity)
            case .sending: sending.transition(.opacity)
            case .done:    done.transition(.opacity)
            }

            // Edge glow: faint at rest, grows with the drag, full during sending/done.
            EdgeGlow(colors: theme.colors, intensity: edgeIntensity)
        }
        .preferredColorScheme(.dark)
        .animation(.easeInOut(duration: 0.5), value: phase)
        .animation(.easeInOut(duration: 0.8), value: theme)
        .sensoryFeedback(.success, trigger: phase == .done)
    }

    private var edgeIntensity: Double {
        switch phase {
        case .review:  0.1 + 0.5 * lift
        case .sending: 0.85
        case .done:    1.0
        }
    }

    // Review
    private var review: some View {
        ZStack {
            VStack(spacing: 10) {
                Text("Review payment").font(.caption).foregroundStyle(.white.opacity(0.5))
                    .padding(.top, 60)
                Spacer().frame(height: 24)
                Circle().fill(.white.opacity(0.08)).frame(width: 44, height: 44)
                    .overlay(Text("MB").font(.footnote.weight(.semibold)))
                Text("To Marco Bellini").font(.footnote).foregroundStyle(.white.opacity(0.7))
                Text("€680.00").font(.system(size: 56, weight: .semibold, design: .rounded))
                Text("Rent · November").font(.caption).foregroundStyle(.white.opacity(0.5))

                VStack(spacing: 0) {
                    row("From", "Everyday ·· 4821")
                    Divider().overlay(.white.opacity(0.08))
                    row("Arrives", "In seconds")
                    Divider().overlay(.white.opacity(0.08))
                    row("Reference", "RENT-NOV")
                }
                .padding(.horizontal, 14)
                .background(.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                .padding(.horizontal, 24).padding(.top, 24)

                Spacer()
            }
            .opacity(1 - 0.35 * lift)

            BottomPool(colors: theme.colors, lift: lift)

            VStack { Spacer(); LiftToPay(theme: theme, lift: $lift, onComplete: send) }
        }
    }

    private func row(_ k: String, _ v: String) -> some View {
        HStack {
            Text(k).foregroundStyle(.white.opacity(0.5))
            Spacer()
            Text(v)
        }
        .font(.caption).padding(.vertical, 12)
    }

    // Sending: a soft orb pulses near the top, label shimmers
    private var sending: some View {
        VStack(spacing: 6) {
            TimelineView(.animation) { tl in
                let p = (sin(tl.date.timeIntervalSinceReferenceDate * 3) + 1) / 2
                Circle()
                    .fill(RadialGradient(colors: [theme.colors[2].opacity(0.8), theme.colors[0].opacity(0.25), .clear],
                                         center: .center, startRadius: 0, endRadius: 60))
                    .frame(width: 120, height: 120)
                    .scaleEffect(0.9 + 0.2 * p)
                    .blur(radius: 6)
            }
            .padding(.top, 90)

            Spacer()
            ShimmerText(text: "Sending €680 to Marco", tint: theme.colors[2])
            Text("Rent · November").font(.caption2).foregroundStyle(.white.opacity(0.45))
            Spacer(); Spacer()
        }
    }

    // Done: check + count-up amount + Done button
    private var done: some View {
        VStack(spacing: 10) {
            Spacer()
            Image(systemName: "checkmark")
                .font(.system(size: 34, weight: .semibold))
                .foregroundStyle(theme.check)
                .symbolEffect(.bounce, value: phase)
            Text(amount, format: .currency(code: "EUR"))
                .font(.system(size: 52, weight: .semibold, design: .rounded))
                .contentTransition(.numericText(value: amount))
            Text("Paid to Marco Bellini").font(.footnote).foregroundStyle(.white.opacity(0.7))
            Text("22 Nov 2026 · 18:06").font(.caption2).foregroundStyle(.white.opacity(0.4))
            Button("Done", action: reset)
                .font(.footnote.weight(.semibold)).foregroundStyle(.black)
                .padding(.horizontal, 22).padding(.vertical, 9)
                .background(.white.opacity(0.9), in: Capsule())
                .padding(.top, 22)
            Spacer(); Spacer()
        }
    }

    // Flow
    private func send() {
        withAnimation { phase = .sending }
        Task {
            try? await Task.sleep(for: .seconds(1.8))
            amount = 640
            withAnimation { phase = .done }
            try? await Task.sleep(for: .seconds(0.3))
            withAnimation(.easeOut(duration: 1.0)) { amount = 680 }
        }
    }

    private func reset() {
        withAnimation { phase = .review }
        theme = theme.next // the demo cycles blue -> coral -> turquoise -> white
    }
}

// MARK: - Shimmer label

struct ShimmerText: View {
    let text: String
    let tint: Color

    var body: some View {
        TimelineView(.animation) { tl in
            let t = tl.date.timeIntervalSinceReferenceDate
            let x = (t.truncatingRemainder(dividingBy: 1.6) / 1.6) * 1.6 - 0.3 // sweeps -0.3 ... 1.3
            Text(text)
                .font(.subheadline.weight(.medium))
                .foregroundStyle(.white.opacity(0.55))
                .overlay {
                    Text(text).font(.subheadline.weight(.medium)).foregroundStyle(tint)
                        .mask(
                            LinearGradient(stops: [
                                .init(color: .clear, location: x - 0.2),
                                .init(color: .white, location: x),
                                .init(color: .clear, location: x + 0.2)
                            ], startPoint: .leading, endPoint: .trailing)
                        )
                }
        }
    }
}

#Preview { TidesendGlowDemo() }
