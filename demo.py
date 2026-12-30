import tkinter as tk
import threading
import time
import keyboard

# Function to activate the button
def activate_button():
    print("Hello World!")

# Function to check if spacebar is being held down for 2 seconds
def check_spacebar():
    while True:
        if keyboard.is_pressed('space'):
            start_time = time.time()
            while keyboard.is_pressed('space'):
                if time.time() - start_time >= 2:
                    activate_button()
                    break
            # Adjust sleep time to control the speed of checking
            time.sleep(0.1)
        else:
            time.sleep(0.1)

# Start a separate thread to continuously check spacebar press
spacebar_thread = threading.Thread(target=check_spacebar)
spacebar_thread.start()

# Main GUI window
root = tk.Tk()
root.title("Press and Hold Spacebar")
root.geometry("300x100")

# Create a label
label = tk.Label(root, text="Press and Hold Spacebar for 2 Seconds to Print 'Hello World!'", font=("Arial", 12))
label.pack(pady=20)

# Run the GUI
root.mainloop()
