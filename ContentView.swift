import SwiftUI

struct ContentView: View {
    @StateObject private var pomodoroTimer = PomodoroTimer()
    @State private var showingStatistics = false
    @State private var showingSettings = false
    @State private var countdownToNext = 0
    @State private var newTaskTitle = ""
    @FocusState private var taskFieldFocused: Bool
    @State private var sessionCompletedAt: Date?
    @Environment(\.colorScheme) var systemColorScheme
    @EnvironmentObject var colorSchemeManager: ColorSchemeManager

    var body: some View {
        NavigationView {
            VStack(spacing: 30) {
                headerView
                taskEntryView
                timerMainView

                if pomodoroTimer.isSessionComplete && countdownToNext > 0 {
                    sessionCompleteView
                }

                controlButtonsView
                progressView

                Spacer()
            }
            .padding()
            .background(systemColorScheme == .dark ? Color.black : Color.white)
            .navigationBarTitleDisplayMode(.inline)
            .navigationBarBackButtonHidden(false)
            .navigationBarItems(
                leading: Button(action: { showingSettings = true }) {
                    Image(systemName: "gearshape.fill").font(.title2)
                },
                trailing: Button(action: { showingStatistics = true }) {
                    Image(systemName: "chart.bar.fill").font(.title2)
                }
            )
        }
        .sheet(isPresented: $showingSettings) {
            SettingsView(isShowingSettings: $showingSettings) { work, short, long, sessions in
                pomodoroTimer.configure(
                    workDuration: work,
                    shortBreakDuration: short,
                    longBreakDuration: long,
                    sessionsUntilLongBreak: sessions
                )
            }
        }
        .sheet(isPresented: $showingStatistics) {
            SimpleStatisticsView(sessions: pomodoroTimer.sessions, isPresented: $showingStatistics)
        }
        .onReceive(Timer.publish(every: 1, on: .main, in: .common).autoconnect()) { _ in
            updateCountdown()
        }
        .onChange(of: pomodoroTimer.isSessionComplete) { newValue in
            sessionCompletedAt = newValue ? Date() : nil
        }
        .preferredColorScheme(colorSchemeManager.colorScheme)
    }

    private var taskEntryView: some View {
        VStack(spacing: 12) {
            // Task input field
            HStack(spacing: 8) {
                TextField("What are you working on?", text: $newTaskTitle)
                    .textFieldStyle(RoundedBorderTextFieldStyle())
                    .submitLabel(.done)
                    .focused($taskFieldFocused)
                    .onSubmit {
                        addNewTask()
                    }
                
                Button(action: addNewTask) {
                    Image(systemName: "plus.circle.fill")
                        .font(.title2)
                        .foregroundColor(.blue)
                }
                .disabled(newTaskTitle.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            }

            // Task list
            if !pomodoroTimer.tasks.isEmpty {
                VStack(spacing: 0) {
                    ForEach(pomodoroTimer.tasks.prefix(3)) { task in
                        TaskRowView(
                            task: task,
                            isCurrentTask: task.id == pomodoroTimer.currentTask?.id,
                            onToggle: { pomodoroTimer.toggleTask(id: task.id) },
                            onSelect: { pomodoroTimer.setCurrentTask(to: task.title) },
                            onDelete: { pomodoroTimer.removeTask(id: task.id) }
                        )
                    }
                    
                    if pomodoroTimer.tasks.count > 3 {
                        HStack {
                            Text("\(pomodoroTimer.tasks.count - 3) more tasks...")
                                .font(.caption)
                                .foregroundColor(.secondary)
                            Spacer()
                        }
                        .padding(.horizontal, 12)
                        .padding(.vertical, 8)
                    }
                }
                .background(
                    RoundedRectangle(cornerRadius: 12)
                        .fill(Color(.systemGray6))
                )
            }
        }
    }
    
    private func addNewTask() {
        let title = newTaskTitle.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !title.isEmpty else { return }
        
        pomodoroTimer.addTask(title: title)
        newTaskTitle = ""
        taskFieldFocused = true
    }

    private var headerView: some View {
        VStack(spacing: 4) {
            Text("Pomodoro Timer")
                .font(.largeTitle)
                .fontWeight(.bold)
            Text("Cycle \(pomodoroTimer.currentCycle)")
                .font(.subheadline)
                .foregroundColor(.secondary)
        }
    }

    private var timerMainView: some View {
        VStack(spacing: 16) {
            Text(pomodoroTimer.getCurrentSessionType())
                .font(.title2)
                .fontWeight(.semibold)
                .foregroundColor(sessionTypeColor)

            if let currentTask = pomodoroTimer.currentTask {
                Text("Focus: \(currentTask.title)")
                    .font(.subheadline)
                    .foregroundColor(.secondary)
                    .lineLimit(2)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal)
            }

            ZStack {
                Circle()
                    .stroke(lineWidth: 20)
                    .opacity(0.2)
                    .foregroundColor(.secondary)

                Circle()
                    .trim(from: 0.0, to: CGFloat(progress))
                    .stroke(style: StrokeStyle(lineWidth: 20, lineCap: .round))
                    .foregroundColor(sessionTypeColor)
                    .rotationEffect(.degrees(-90))
                    .animation(.linear, value: progress)

                VStack(spacing: 4) {
                    Text(timeString)
                        .font(.system(size: 48, weight: .bold, design: .monospaced))
                    if pomodoroTimer.isActive {
                        Text("Running")
                            .font(.caption)
                            .foregroundColor(.secondary)
                    }
                }
            }
            .frame(width: 250, height: 250)
        }
    }

    private var sessionCompleteView: some View {
        VStack(spacing: 8) {
            Text("Session Complete!")
                .font(.headline)
                .foregroundColor(.green)
            Text("Next session starts in \(countdownToNext) seconds")
                .font(.subheadline)
                .foregroundColor(.secondary)
            
            Button("Skip Wait") {
                pomodoroTimer.nextSession()
                if pomodoroTimer.autoStartNext {
                    pomodoroTimer.startTimer()
                }
            }
            .font(.caption)
            .foregroundColor(.blue)
        }
        .padding()
        .background(
            RoundedRectangle(cornerRadius: 12)
                .fill(Color.green.opacity(systemColorScheme == .dark ? 0.2 : 0.1))
        )
    }

    private var controlButtonsView: some View {
        VStack(spacing: 20) {
            HStack(spacing: 20) {
                Button(action: {
                    pomodoroTimer.isActive ? pomodoroTimer.pauseTimer() : pomodoroTimer.startTimer()
                }) {
                    Image(systemName: pomodoroTimer.isActive ? "pause.fill" : "play.fill")
                        .font(.title)
                        .frame(width: 60, height: 60)
                        .background(Color.blue)
                        .foregroundColor(.white)
                        .clipShape(Circle())
                        .shadow(radius: 5)
                }

                Button(action: {
                    pomodoroTimer.resetTimer()
                }) {
                    Image(systemName: "stop.fill")
                        .font(.title)
                        .frame(width: 60, height: 60)
                        .background(Color.gray)
                        .foregroundColor(.white)
                        .clipShape(Circle())
                        .shadow(radius: 5)
                }

                if pomodoroTimer.isActive || pomodoroTimer.hasStartedSession {
                    Button(action: {
                        pomodoroTimer.skipToNext()
                    }) {
                        Image(systemName: "forward.fill")
                            .font(.title)
                            .frame(width: 60, height: 60)
                            .background(Color.orange)
                            .foregroundColor(.white)
                            .clipShape(Circle())
                            .shadow(radius: 5)
                    }
                }
            }

            Button(action: {
                pomodoroTimer.resetCycle()
            }) {
                HStack {
                    Image(systemName: "arrow.clockwise.circle")
                    Text("Reset Cycle")
                }
                .foregroundColor(.red)
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
                .background(Color.red.opacity(0.1))
                .cornerRadius(20)
            }
        }
    }

    private var progressView: some View {
        VStack(spacing: 16) {
            HStack {
                Image(systemName: "checkmark.seal.fill")
                    .foregroundColor(.green)
                Text("Completed Sessions: \(pomodoroTimer.completedSessions)")
                    .fontWeight(.medium)
                Spacer()
            }

            HStack {
                VStack(alignment: .leading) {
                    Text("Auto Start Next")
                        .fontWeight(.medium)
                    Text("Automatically start the next session")
                        .font(.caption2)
                        .foregroundColor(.secondary)
                }
                Spacer()
                Toggle("", isOn: Binding(
                    get: { pomodoroTimer.autoStartNext },
                    set: { _ in pomodoroTimer.toggleAutoStart() }
                ))
            }
        }
        .padding()
        .background(
            RoundedRectangle(cornerRadius: 12)
                .fill(Color(.systemGray6))
        )
    }

    private var sessionTypeColor: Color {
        pomodoroTimer.isWorkTime ? .red : .green
    }

    private var progress: Double {
        let totalTime = pomodoroTimer.getCurrentDuration()
        return 1.0 - (Double(pomodoroTimer.timeRemaining) / Double(totalTime))
    }

    private var timeString: String {
        let minutes = Int(pomodoroTimer.timeRemaining) / 60
        let seconds = Int(pomodoroTimer.timeRemaining) % 60
        return String(format: "%02d:%02d", minutes, seconds)
    }

    private func updateCountdown() {
        if pomodoroTimer.isSessionComplete && !pomodoroTimer.isActive {
            if let completedAt = sessionCompletedAt {
                let elapsed = Int(Date().timeIntervalSince(completedAt))
                countdownToNext = max(0, 3 - elapsed)
                
                // Auto start next session when countdown reaches 0
                if countdownToNext == 0 && pomodoroTimer.autoStartNext {
                    pomodoroTimer.nextSession()
                    pomodoroTimer.startTimer()
                }
            }
        } else {
            countdownToNext = 0
        }
    }
}

// MARK: - Task Row Component
struct TaskRowView: View {
    let task: TaskItem
    let isCurrentTask: Bool
    let onToggle: () -> Void
    let onSelect: () -> Void
    let onDelete: () -> Void
    
    var body: some View {
        HStack(spacing: 12) {
            Button(action: onToggle) {
                Image(systemName: task.isDone ? "checkmark.circle.fill" : "circle")
                    .font(.title3)
                    .foregroundColor(task.isDone ? .green : .gray)
            }
            .buttonStyle(PlainButtonStyle())
            
            VStack(alignment: .leading, spacing: 2) {
                Text(task.title)
                    .font(.body)
                    .strikethrough(task.isDone)
                    .foregroundColor(task.isDone ? .secondary : .primary)
                    .lineLimit(1)
                
                if isCurrentTask {
                    Text("Current Focus")
                        .font(.caption2)
                        .foregroundColor(.blue)
                        .fontWeight(.medium)
                }
            }
            .onTapGesture {
                if !task.isDone {
                    onSelect()
                }
            }
            
            Spacer()
            
            Button(action: onDelete) {
                Image(systemName: "trash")
                    .font(.caption)
                    .foregroundColor(.red)
            }
            .buttonStyle(PlainButtonStyle())
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
        .background(
            RoundedRectangle(cornerRadius: 8)
                .fill(isCurrentTask ? Color.blue.opacity(0.1) : Color.clear)
        )
        .overlay(
            RoundedRectangle(cornerRadius: 8)
                .stroke(isCurrentTask ? Color.blue.opacity(0.3) : Color.clear, lineWidth: 1)
        )
    }
}
