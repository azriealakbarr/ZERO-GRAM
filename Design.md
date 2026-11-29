# Video Breakdowns + Code

## 1. Tidesend: SwiftUI edge-glow payment concept

**Clip:** ~31 s, portrait (840×1200), dark payment app in an iPhone frame. One flow repeats in four colour themes.

### What happens
- **Review screen:** "Review payment", an "MB" avatar, "To Marco Bellini", **€680.00**, "Rent · November", and a card listing From (Everyday ·· 4821), Arrives (In seconds), Reference (RENT-NOV).
- **Lift to pay:** A round white arrow button sits at the bottom with a pool of coloured light under it. Dragging it up raises and brightens the pool. The label becomes "Let go to pay" and the content above fades slightly.
- **Sending:** The screen goes nearly black. A soft orb pulses near the top, a shimmering "Sending €680 to Marco" label appears, and the whole screen edge glows along the device corners.
- **Done:** A coloured checkmark, the amount counting up (€640.00 → €680.00), "Paid to Marco Bellini", a timestamp and a white "Done" pill. Tapping Done resets the flow.

### Themes in the clip
| Theme | Colours | Checkmark |
|---|---|---|
| 1 | Blue → violet | Cyan |
| 2 | Coral → pink → amber | Amber |
| 3 | Turquoise / teal | Teal |
| 4 | White / monochrome silver | White |

Note: the brief mentions turquoise, blue, violet and white, but the clip also contains a warm coral/amber theme.

### Code (SwiftUI, iOS 17+)
Use `TidesendGlowDemo()` as the root view. Untested: no Swift toolchain was available.

```swift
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
```

---

## 2. Landing-page scroll recording (hero + sections)

**Clip:** ~24 s, desktop (1716×1076), a scroll-through of a marketing site for an AI-agent payments product.

### What it shows, top to bottom
- **Hero:** Saturated electric-blue field, white logo top-left, "Sign in" and "Get started" pills top-right. The headline "Let agents buy anything online." is tilted in 3D and drifts. Glossy 3D objects (carts, gift boxes, % tags, cards, cash, coins, card terminal, bags, small business figures) float around and sometimes pass in front of it.
- **Floating nav:** A pill bar at the bottom (Home / Products / About / Pricing / Get started) stays fixed throughout.
- **Transition:** Hard edge from blue to white. The 3D props keep floating in the side margins.
- **Customer quotes:** Three slightly tilted browser-window cards with blue borders.
- **Explore our products:** White cards over dark scan-line "CRT" screenshots, plus a Voice card with a node-and-line partner diagram.
- **Integrations:** A "Browser integrations" panel (selectable list beside a dark code panel) and a "Messaging integrations" panel with an iMessage-style approval bubble.
- **Crumpled paper:** A grey crumpled-paper ball acts as a visual break.
- **FAQ:** General / Vault / Issuing tabs above an accordion.
- **Footer:** Back to electric blue, small white link columns, a scrolling merchant ticker, and a huge outlined wordmark.

**Feel:** Playful and loud (electric blue, white, chrome 3D props) paired with clean product-UI cards. The CRT scan-line effect is used only on screenshots.

### Code (single HTML file, no dependencies)
This recreation uses a made-up brand ("Cartwheel") and placeholder copy, with emoji standing in for the 3D renders. It does not use the original site's name, logo or text. Swap in your own image assets where the `props` array is built.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cartwheel — hero & scroll study</title>
<style>
  :root{
    --blue:#0a0cff; --blue-deep:#0507c9; --ink:#0b0b14; --paper:#fff; --mist:#f1f1f5; --line:#dcdce6;
  }
  *{box-sizing:border-box;margin:0}
  html{scroll-behavior:smooth}
  body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);background:var(--paper);overflow-x:hidden}
  a{color:inherit;text-decoration:none}

  /* ---------- top bar + floating pill nav ---------- */
  .top{position:fixed;inset:0 0 auto 0;z-index:50;display:flex;justify-content:space-between;align-items:center;padding:18px 28px;color:#fff;mix-blend-mode:normal;pointer-events:none}
  .top>*{pointer-events:auto}
  .top.dark{color:var(--blue)}
  .top.dark .pill{background:#fff;color:var(--blue);border-color:var(--line)}
  .top.dark .pill.solid{background:var(--blue);color:#fff;border-color:var(--blue)}
  .top.dark .logo i{border-color:var(--blue);border-right-color:transparent}
  .logo{font-weight:700;letter-spacing:-.02em;font-size:18px;display:flex;align-items:center;gap:8px}
  .logo i{width:22px;height:22px;border-radius:50%;border:3px solid #fff;border-right-color:transparent;display:inline-block;animation:spin 6s linear infinite}
  .btns{display:flex;gap:8px}
  .pill{font-size:12px;font-weight:600;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.18);color:#fff;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(6px)}
  .pill.solid{background:#fff;color:var(--blue)}
  .dock{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:60;display:flex;gap:4px;padding:5px;border-radius:999px;background:rgba(255,255,255,.9);border:1px solid var(--line);backdrop-filter:blur(10px);box-shadow:0 6px 24px rgba(0,0,40,.18)}
  .dock a{font-size:11px;font-weight:500;padding:7px 12px;border-radius:999px;color:#444}
  .dock a.on{background:#fff;box-shadow:0 0 0 1px var(--line);color:#000}
  .dock a.cta{background:var(--blue);color:#fff}

  /* ---------- hero ---------- */
  .hero{position:relative;height:100vh;min-height:620px;background:radial-gradient(120% 90% at 50% 30%,#1a1cff,var(--blue) 45%,var(--blue-deep));overflow:hidden;perspective:1100px}
  .stage{position:absolute;inset:0;transform-style:preserve-3d}
  .headline{position:absolute;left:50%;top:50%;width:min(86vw,980px);transform:translate(-50%,-50%) rotateX(var(--rx,8deg)) rotateY(var(--ry,-14deg)) rotateZ(-8deg);transform-style:preserve-3d;transition:transform .25s ease-out;text-align:center;z-index:5}
  .headline h1{color:#fff;font-size:clamp(44px,9vw,128px);line-height:.95;letter-spacing:-.045em;font-weight:800;text-shadow:0 1px 0 #cfd3ff,0 2px 0 #b9beff,0 3px 0 #a2a8ff,0 4px 0 #8c93ff,0 5px 0 #767dff,0 14px 30px rgba(0,0,60,.45)}
  .headline h1 span{display:block}
  .obj{position:absolute;font-size:var(--s,56px);line-height:1;will-change:transform;filter:drop-shadow(0 14px 14px rgba(0,0,50,.4));animation:drift var(--d,9s) ease-in-out infinite;animation-delay:var(--dl,0s);user-select:none}
  .obj.front{z-index:8}
  .obj.back{z-index:2;opacity:.8}
  @keyframes drift{
    0%,100%{transform:translate3d(0,0,var(--z,0)) rotate(var(--r0,-12deg))}
    50%{transform:translate3d(var(--dx,18px),var(--dy,-26px),var(--z,0)) rotate(var(--r1,16deg))}
  }
  @keyframes spin{to{transform:rotate(360deg)}}
  .scroll-hint{position:absolute;bottom:70px;left:50%;transform:translateX(-50%);color:#fff;font-size:12px;opacity:.75;z-index:9;letter-spacing:.08em;text-transform:uppercase}

  /* ---------- white sections ---------- */
  .white{position:relative;background:#fff;padding:110px 24px 60px}
  .white::before{content:"";position:absolute;inset:-1px 0 auto 0;height:1px;background:var(--blue)}
  .side{position:absolute;font-size:64px;filter:drop-shadow(0 10px 10px rgba(0,0,0,.2));animation:drift 10s ease-in-out infinite}
  .side.l{left:2.5%}.side.r{right:2.5%}
  .wrap{max-width:1040px;margin:0 auto;position:relative;z-index:2}
  .kicker{text-align:center;color:#666;font-size:13px;max-width:420px;margin:0 auto 40px}
  h2{font-size:clamp(24px,3vw,32px);letter-spacing:-.02em;text-align:center;margin-bottom:10px}
  .sub{text-align:center;color:#666;font-size:14px;margin-bottom:40px}

  .quotes{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;align-items:start;margin-bottom:120px}
  .q{background:#fff;border:2.5px solid var(--blue);border-radius:10px;padding:34px 18px 18px;position:relative;box-shadow:6px 6px 0 rgba(10,12,255,.12);transition:transform .3s}
  .q::before{content:"";position:absolute;left:10px;top:11px;width:7px;height:7px;border-radius:50%;background:var(--blue);box-shadow:12px 0 0 var(--blue),24px 0 0 var(--blue)}
  .q:nth-child(1){transform:rotate(-1.6deg)}
  .q:nth-child(2){transform:rotate(.8deg) translateY(-14px)}
  .q:nth-child(3){transform:rotate(1.8deg) translateY(10px)}
  .q:hover{transform:rotate(0) translateY(-6px)}
  .q b{font-size:34px;color:var(--blue);line-height:.6;display:block;margin-bottom:6px}
  .q p{font-size:14px;line-height:1.45}
  .q small{display:flex;justify-content:space-between;margin-top:18px;font-size:11px;color:#666}

  .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-bottom:110px}
  .card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px;box-shadow:0 20px 40px -22px rgba(0,0,60,.35)}
  .crt{height:190px;border-radius:9px;background:#0b0d12;position:relative;overflow:hidden;display:grid;place-items:center;color:#9fb;font-size:42px}
  .crt::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.06) 0 1px,transparent 1px 3px);mix-blend-mode:screen;animation:scan 8s linear infinite}
  @keyframes scan{to{background-position:0 120px}}
  .card h3{margin:14px 6px 4px;font-size:17px}
  .card p{margin:0 6px 14px;font-size:12.5px;color:#666;line-height:1.45}
  .card .go{margin:0 6px 6px;display:inline-block;background:var(--blue);color:#fff;font-size:12px;font-weight:600;padding:8px 14px;border-radius:7px}

  .panel{display:grid;grid-template-columns:1fr 1.25fr;background:#efece6;border-radius:18px;padding:16px;gap:16px;margin-bottom:22px}
  .panel .l{padding:24px}
  .panel h3{font-size:22px;margin-bottom:8px}
  .panel .l p{font-size:13px;color:#555;line-height:1.5;margin-bottom:18px}
  .opt{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:8px;padding:10px 12px;margin-bottom:8px;font-size:12.5px;cursor:pointer;width:100%;text-align:left;font-family:inherit}
  .opt.on{border-color:var(--blue);box-shadow:0 0 0 2px rgba(10,12,255,.15)}
  .code{background:#101114;border-radius:12px;padding:18px;color:#cdd3e0;font:12px/1.55 ui-monospace,Menlo,monospace;position:relative;min-height:240px;overflow:hidden}
  .code::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px);pointer-events:none}
  .code .k{color:#8ea2ff}.code .s{color:#7ee0b3}
  .toast{position:absolute;right:16px;bottom:16px;background:#fff;color:#111;border-radius:10px;padding:10px 12px;font:12px system-ui;width:220px;z-index:2;box-shadow:0 10px 30px rgba(0,0,0,.4)}
  .toast em{font-style:normal;display:inline-block;margin-top:6px;background:#111;color:#fff;border-radius:6px;padding:5px 9px;font-size:11px}
  .panel.rev{grid-template-columns:1.25fr 1fr}

  /* orbit-ish node diagram */
  .nodes{position:relative;height:300px;margin:0 0 100px}
  .node{position:absolute;background:#fff;border:1px solid var(--line);border-top:4px solid var(--c,#cdd);border-radius:6px;padding:10px 16px;font-size:12px;box-shadow:0 8px 20px -10px rgba(0,0,0,.25);animation:drift 11s ease-in-out infinite}
  .nodes svg{position:absolute;inset:0;width:100%;height:100%}
  .nodes line{stroke:#bbb;stroke-width:1}

  .crumple{height:300px;display:grid;place-items:center;margin-bottom:60px}
  .crumple div{width:230px;height:230px;background:conic-gradient(from 20deg,#eee,#bbb,#f6f6f6,#aaa,#ddd,#fafafa,#999,#eee);clip-path:polygon(8% 30%,25% 6%,48% 14%,72% 2%,92% 24%,98% 52%,84% 80%,58% 98%,32% 90%,10% 74%);filter:drop-shadow(0 20px 20px rgba(0,0,0,.25));animation:drift 8s ease-in-out infinite}

  /* FAQ */
  .tabs{display:flex;max-width:620px;margin:0 auto 20px;background:var(--mist);border-radius:8px;padding:3px}
  .tabs button{flex:1;border:0;background:none;padding:9px;font:600 12px inherit;font-family:inherit;border-radius:6px;cursor:pointer;color:#555}
  .tabs button.on{background:var(--blue);color:#fff}
  .faq{max-width:620px;margin:0 auto 140px;background:#fff;border-radius:12px;box-shadow:0 20px 50px -25px rgba(0,0,60,.35);padding:6px 20px}
  .faq details{border-bottom:1px solid var(--line);padding:14px 0;font-size:13px}
  .faq details:last-child{border:0}
  .faq summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between}
  .faq summary::after{content:"+";color:#777}
  .faq details[open] summary::after{content:"–"}
  .faq p{margin-top:10px;color:#666;line-height:1.5}

  /* ---------- footer ---------- */
  footer{background:var(--blue);color:#fff;padding:90px 40px 0;position:relative;overflow:hidden}
  .cols{display:grid;grid-template-columns:1.6fr repeat(4,1fr);gap:20px;font-size:11px;max-width:1100px;margin:0 auto 120px}
  .cols h4{font-size:11px;opacity:.6;margin-bottom:10px;font-weight:500}
  .cols a{display:block;margin-bottom:7px;opacity:.9}
  .ticker{display:flex;white-space:nowrap;overflow:hidden;font-size:10px;opacity:.8;border-top:1px solid rgba(255,255,255,.25);padding:10px 0;margin:0 -40px}
  .ticker div{display:flex;gap:26px;padding-right:26px;animation:tick 30s linear infinite}
  @keyframes tick{to{transform:translateX(-100%)}}
  .mark{font-size:clamp(48px,11.2vw,200px);font-weight:900;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-align:center;line-height:.9;color:transparent;-webkit-text-stroke:2px #fff;margin:0 -40px -.12em;font-family:"Arial Black",Impact,sans-serif}

  @media(max-width:820px){
    .quotes,.cards,.panel,.panel.rev,.cols{grid-template-columns:1fr}
    .side{display:none}
    .dock a:not(.cta):not(.on){display:none}
  }
  @media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
</head>
<body>

<div class="top">
  <a class="logo" href="#"><i></i>cartwheel</a>
  <div class="btns"><a class="pill" href="#">Sign in</a><a class="pill solid" href="#">Get started</a></div>
</div>

<nav class="dock">
  <a class="on" href="#hero">Home</a><a href="#products">Products</a><a href="#integrations">About</a><a href="#faq">Pricing</a><a class="cta" href="#">Get started ↗</a>
</nav>

<!-- HERO -->
<section class="hero" id="hero">
  <div class="stage" id="stage"></div>
  <div class="headline" id="headline"><h1><span>Let agents buy</span><span>anything online</span></h1></div>
  <div class="scroll-hint">Scroll</div>
</section>

<!-- WHITE -->
<section class="white" id="products">
  <span class="side l" style="top:80px">👛</span><span class="side r" style="top:140px;animation-delay:-3s">🤖</span>
  <span class="side l" style="top:620px;animation-delay:-5s">🔒</span><span class="side r" style="top:760px;animation-delay:-2s">📜</span>
  <span class="side l" style="top:1500px;animation-delay:-4s">🎁</span><span class="side r" style="top:1700px;animation-delay:-6s">🧾</span>

  <div class="wrap">
    <p class="kicker">Consumer apps, B2B companies and crypto teams run their agents' purchases on one platform.</p>

    <div class="quotes">
      <div class="q"><b>“</b><p>“Our customers store a card once and their agent buys things on their behalf.”</p><small><span>Example Co.</span><span>Consumer</span></small></div>
      <div class="q"><b>“</b><p>“Corporate cards for agents, with automated company purchases.”</p><small><span>Sample Inc.</span><span>B2B</span></small></div>
      <div class="q"><b>“</b><p>“When a user's balance is on-chain, their agent can still make real purchases.”</p><small><span>Demo Labs</span><span>Crypto</span></small></div>
    </div>

    <h2>Explore our products</h2>
    <p class="sub">Vault, issuing, voice and one buy-tool: what an agent needs to pay for things.</p>
    <div class="cards">
      <div class="card"><div class="crt">🛍️</div><h3>Vault</h3><p>Store a customer's card and let their agent spend it, approved with a passkey.</p><a class="go" href="#">Explore vault</a></div>
      <div class="card"><div class="crt">🛒</div><h3>One buy tool</h3><p>One tool for your agent to search, buy and track orders across thousands of stores.</p><a class="go" href="#">Get started ↗</a></div>
      <div class="card"><div class="crt">💳</div><h3>Issuing</h3><p>Create one-time and multi-use virtual cards for your agent.</p><a class="go" href="#">Explore issuing</a></div>
    </div>

    <h2 id="integrations">Integrates with the tools you use</h2>
    <p class="sub">Browser agents and messaging apps: the stack your agent already runs on.</p>

    <div class="panel">
      <div class="l">
        <h3>Browser integrations</h3>
        <p>Drop the payments call into any browser automation, or bring your own.</p>
        <button class="opt on" data-t="a">▣ Browser A</button>
        <button class="opt" data-t="b">▣ Browser B</button>
        <button class="opt" data-t="c">▣ Your own browser</button>
      </div>
      <div class="code" id="code"></div>
    </div>

    <div class="panel rev">
      <div class="code"><span class="k">POST</span> /v1/payments<br>{ <span class="s">"amount"</span>: 2306,<br>&nbsp;&nbsp;<span class="s">"currency"</span>: <span class="s">"usd"</span> }<br><br>// message sent, waiting on approval
        <div class="toast">Found it. Ready to check out?<br><b>$23.06</b> at a store<br><em>Approve with Face ID</em></div>
      </div>
      <div class="l"><h3>Messaging integrations</h3><p>Chat agents can ask for approval right in the thread and finish the purchase.</p>
        <button class="opt on">💬 Chat app A</button><button class="opt">💬 Chat app B</button></div>
    </div>

    <div class="nodes" id="nodes"></div>
    <div class="crumple"><div></div></div>

    <h2 id="faq">Working with us</h2>
    <p class="sub">Questions, answered</p>
    <div class="tabs" id="tabs"><button class="on" data-f="g">General</button><button data-f="v">Vault</button><button data-f="i">Issuing</button></div>
    <div class="faq" id="faqbox"></div>
  </div>
</section>

<footer>
  <div class="cols">
    <div><b style="font-size:15px">cartwheel</b><p style="opacity:.75;margin-top:10px;max-width:210px;line-height:1.5">We want agents to buy anything online that you can buy as a human.</p></div>
    <div><h4>Product</h4><a href="#">Vault</a><a href="#">Issuing</a><a href="#">Voice</a><a href="#">Pricing</a></div>
    <div><h4>Developers</h4><a href="#">Docs</a><a href="#">API reference</a></div>
    <div><h4>Company</h4><a href="#">About</a><a href="#">Blog</a></div>
    <div><h4>Legal</h4><a href="#">Privacy</a><a href="#">Terms</a></div>
  </div>
  <div class="ticker"><div id="tk"></div><div id="tk2" aria-hidden="true"></div></div>
  <div class="mark">CARTWHEEL</div>
</footer>

<script>
/* ---- floating 3D-ish props around the hero (emoji stand-ins for 3D renders) ---- */
const props = ["🛒","🎁","🏷️","💳","💵","🪙","🛍️","🧾","📦","👜","📱","🕴️"];
const stage = document.getElementById("stage");
const rnd = (a,b)=>a+Math.random()*(b-a);
const objs = [];
for (let i=0;i<38;i++){
  const el = document.createElement("div");
  const front = Math.random()>0.7, back = !front && Math.random()>0.5;
  el.className = "obj " + (front?"front":back?"back":"");
  el.textContent = props[i % props.length];
  el.style.cssText = `left:${rnd(-2,96)}%;top:${rnd(-2,92)}%;--s:${front?rnd(70,110):rnd(34,66)}px;--d:${rnd(7,13)}s;--dl:${-rnd(0,12)}s;--dx:${rnd(-30,30)}px;--dy:${rnd(-40,40)}px;--r0:${rnd(-40,0)}deg;--r1:${rnd(0,40)}deg;--z:${front?rnd(40,140):rnd(-140,0)}px`;
  el.dataset.depth = front?1.6:back?0.4:1;
  stage.appendChild(el); objs.push(el);
}
/* ---- pointer parallax: headline tilts, props shift by depth ---- */
const hero = document.getElementById("hero"), hl = document.getElementById("headline");
hero.addEventListener("pointermove", e=>{
  const x = e.clientX/innerWidth-.5, y = e.clientY/innerHeight-.5;
  hl.style.setProperty("--ry", (-14 + x*16)+"deg");
  hl.style.setProperty("--rx", (8 - y*12)+"deg");
  stage.style.transform = `translate3d(${x*-24}px,${y*-18}px,0)`;
});

/* ---- integrations: tabbed code sample ---- */
const samples = {
  a:`<span class="k">const</span> tx = <span class="k">await</span> pay.charge({\n  card: <span class="s">"vault_card"</span>,\n  amount: <span class="s">2306</span>,\n  merchant: <span class="s">"store.example"</span>\n});\n<span class="k">await</span> browser.fill(tx.details);`,
  b:`<span class="k">const</span> session = browser.create();\n<span class="k">const</span> tx = <span class="k">await</span> pay.charge({\n  card: <span class="s">"virtual"</span>,\n  amount: <span class="s">1499</span>\n});\nsession.submit(tx);`,
  c:`<span class="k">// any automation works</span>\n<span class="k">const</span> card = <span class="k">await</span> pay.issue({\n  type: <span class="s">"one_time"</span>,\n  limit: <span class="s">5000</span>\n});\nuseInYourBrowser(card);`
};
const code = document.getElementById("code");
const show = k => code.innerHTML = samples[k].replace(/\n/g,"<br>") +
  `<div class="toast">Order<br><b>Authorizing…</b><br><em>Approved ✓</em></div>`;
show("a");
document.querySelectorAll(".opt[data-t]").forEach(b=>b.onclick=()=>{
  document.querySelectorAll(".opt[data-t]").forEach(x=>x.classList.remove("on"));
  b.classList.add("on"); show(b.dataset.t);
});

/* ---- partner node diagram ---- */
const nodes = [["Alpha",8,8,"#f3b"],["Beta",36,32,"#6c8"],["Gamma",66,6,"#fa4"],["Delta",84,40,"#8bf"],
               ["Epsilon",6,58,"#fab"],["Zeta",40,70,"#8dd"],["Eta",70,74,"#fc6"]];
const nbox = document.getElementById("nodes");
let svg = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">`;
for (let i=0;i<nodes.length-1;i++) svg += `<line x1="${nodes[i][1]+6}" y1="${nodes[i][2]+6}" x2="${nodes[i+1][1]+6}" y2="${nodes[i+1][2]+6}" vector-effect="non-scaling-stroke"/>`;
nbox.innerHTML = svg + "</svg>" + nodes.map((n,i)=>`<div class="node" style="left:${n[1]}%;top:${n[2]}%;--c:${n[3]};animation-delay:${-i*1.5}s">${n[0]}</div>`).join("");

/* ---- FAQ tabs ---- */
const faqs = {
  g:[["What does this do?","It lets your users' agents pay for things online, with approval from the user."],["Does the merchant need to integrate anything?","No. The agent checks out on the normal storefront."],["Which agent protocols are supported?","Placeholder answer: list your supported protocols here."]],
  v:[["How is the card stored?","Placeholder: tokenised and encrypted at rest."],["How does approval work?","Passkey, Face ID or voice."]],
  i:[["What card types exist?","One-time and multi-use virtual cards."],["Can I set limits?","Yes, per card and per merchant."]]
};
const box = document.getElementById("faqbox");
const draw = k => box.innerHTML = faqs[k].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join("");
draw("g");
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll("#tabs button").forEach(x=>x.classList.remove("on"));
  b.classList.add("on"); draw(b.dataset.f);
});

/* ---- merchant ticker ---- */
const m = ["Walmart","Amazon","Target","Best Buy","Home Depot","Lowe's","Macy's","Wayfair","Etsy","Flights","Hotels","Groceries"];
const row = m.concat(m).map(x=>`<span>${x}</span><span>•</span>`).join("");
tk.innerHTML = row; tk2.innerHTML = row;

/* ---- dock highlight ---- */
const links = [...document.querySelectorAll(".dock a:not(.cta)")];
addEventListener("scroll",()=>{
  const past = scrollY > innerHeight*0.6;
  links.forEach((l,i)=>l.classList.toggle("on", past ? i===1 : i===0));
  const f = document.querySelector("footer").getBoundingClientRect().top;
  document.querySelector(".top").classList.toggle("dark", scrollY > innerHeight-60 && f > 60);
},{passive:true});
</script>
</body>
</html>
```
