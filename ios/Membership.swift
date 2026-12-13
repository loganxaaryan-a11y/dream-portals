import Foundation
import StoreKit
import SwiftUI

@MainActor
final class Membership: ObservableObject {
    static let monthly = "com.saucestudio.dreamportals.plus.monthly"
    @Published private(set) var product: Product?
    @Published private(set) var active = false
    @Published private(set) var canTry = false
    @Published private(set) var busy = false
    @Published var note = ""

    func watch() async {
        for await result in StoreKit.Transaction.updates {
            guard case .verified(let order) = result, order.productID == Self.monthly else { continue }
            await refresh()
            await order.finish()
        }
    }

    func refresh() async {
        var hasAccess = false
        for await result in StoreKit.Transaction.currentEntitlements {
            guard case .verified(let order) = result,
                  order.productID == Self.monthly, !order.isUpgraded,
                  order.revocationDate == nil else { continue }
            hasAccess = true
        }
        active = hasAccess
        do {
            product = try await Product.products(for: [Self.monthly]).first
            canTry = false
            if let subscription = product?.subscription,
               let offer = subscription.introductoryOffer, offer.paymentMode == .freeTrial,
               offer.period.unit == .month, offer.period.value == 1, offer.periodCount == 1 {
                canTry = await subscription.isEligibleForIntroOffer
            }
        } catch {
            product = nil
            canTry = false
        }
    }

    func buy() async {
        guard !busy, !active, let product else { return }
        busy = true
        note = ""
        defer { busy = false }
        do {
            switch try await product.purchase() {
            case .success(.verified(let order)):
                guard order.productID == Self.monthly else { return }
                await refresh()
                await order.finish()
                if !active { note = "Waiting for Apple to confirm access. Try Restore purchases." }
            case .success(.unverified(_, _)):
                note = "This purchase could not be verified."
            case .pending:
                note = "Waiting for purchase approval."
            case .userCancelled:
                break
            @unknown default:
                note = "Please check your Apple subscription status."
            }
        } catch { note = "Could not complete the purchase. Please try again." }
    }

    func restore() async {
        guard !busy else { return }
        busy = true
        defer { busy = false }
        do {
            try await AppStore.sync()
            await refresh()
            note = active ? "Subscription restored." : "No active subscription found."
        } catch { note = "Could not restore purchases. Check your connection." }
    }
}

struct PlusSheet: View {
    @EnvironmentObject private var store: Membership
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    Artwork(cover: "attic_library").frame(height: 180).clipShape(RoundedRectangle(cornerRadius: 20))
                    Text("Dream Portals+").font(.largeTitle.bold())
                    Text("All 13 worlds and 20 stories and guided sessions, ready to play offline.")
                    if store.active {
                        Text("Your monthly subscription is active.")
                    } else if let plan = store.product {
                        Text(store.canTry ? "One month free, then \(plan.displayPrice) per month." : "\(plan.displayPrice) per month.")
                            .font(.title2.bold())
                        Text("Renews automatically each month until cancelled. Manage or cancel in your Apple Account before the next renewal.")
                        Button(store.canTry ? "Start one free month" : "Subscribe for \(plan.displayPrice) per month") {
                            Task { await store.buy() }
                        }.buttonStyle(.borderedProminent).disabled(store.busy)
                    } else {
                        Text("Subscriptions are unavailable right now. Seven worlds and eight sessions are always free.")
                        Button("Try again") { Task { await store.refresh() } }
                    }
                    if !store.note.isEmpty { Text(store.note) }
                    Button("Restore purchases") { Task { await store.restore() } }.disabled(store.busy)
                    Link("Manage subscription", destination: URL(string:"https://apps.apple.com/account/subscriptions")!)
                    Link("Privacy and support", destination: URL(string:"https://loganxaaryan-a11y.github.io/dream-portals/privacy.html")!)
                    Link("Terms of use", destination: URL(string:"https://www.apple.com/legal/internet-services/itunes/dev/stdeula/")!)
                }.padding(24)
            }
            .toolbar { Button("Done") { dismiss() } }
        }.preferredColorScheme(.dark)
    }
}
