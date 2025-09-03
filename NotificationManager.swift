//
//  NotificationManager.swift
//  PomodoroTimer
//
//  Created by Suim Park on 8/17/25.
//

import Foundation
import UserNotifications
import AudioToolbox
import UIKit

class NotificationManager: ObservableObject {
    static let shared = NotificationManager()
    
    private init() {}
    
    func requestNotificationPermission() {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, error in
            DispatchQueue.main.async {
                if granted {
                    print("Notification permission granted.")
                } else {
                    print("Notification permission denied.")
                }
            }
        }
    }
    
    func scheduleNotification(title: String, body: String, timeInterval: TimeInterval) {
        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        
        // 더 강한 알림 소리 (기본 소리 사용, Critical은 특별한 권한 필요)
        content.sound = .default
        content.badge = 1
        
        // 알림 카테고리 설정
        content.categoryIdentifier = "POMODORO_SESSION_COMPLETE"
        
        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: timeInterval, repeats: false)
        let request = UNNotificationRequest(identifier: "pomodoro_\(UUID().uuidString)", content: content, trigger: trigger)
        
        UNUserNotificationCenter.current().add(request) { error in
            if let error = error {
                print("Failed to schedule notification: \(error)")
            } else {
                print("Notification scheduled: '\(title)' in \(Int(timeInterval)) seconds")
            }
        }
    }
    
    // 앱 내에서 직접 재생할 수 있는 사운드 추가
    func playCompletionSound() {
        // 햅틱 피드백 추가
        let impactFeedback = UIImpactFeedbackGenerator(style: .heavy)
        impactFeedback.prepare()
        impactFeedback.impactOccurred()
        
        // 시스템 사운드 재생 (선택적)
        AudioServicesPlaySystemSound(SystemSoundID(1322)) // Anticipate.caf
    }
    
    // 알림 카테고리 설정
    func setupNotificationCategories() {
        let skipAction = UNNotificationAction(
            identifier: "SKIP_TO_NEXT",
            title: "Skip to Next Session",
            options: []
        )
        
        let sessionCompleteCategory = UNNotificationCategory(
            identifier: "POMODORO_SESSION_COMPLETE",
            actions: [skipAction],
            intentIdentifiers: [],
            options: []
        )
        
        UNUserNotificationCenter.current().setNotificationCategories([sessionCompleteCategory])
    }
    
    func cancelAllNotifications() {
        UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
    }
}
