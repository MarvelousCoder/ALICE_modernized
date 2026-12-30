from tkinter import *

root = Tk()

root.geometry("655x333")

f1 = Frame(root,bg="grey",borderwidth =6,relief=SUNKEN)
f1.pack(side = LEFT,fill='y')

f2 = Frame(root,borderwidth=9,bg="grey",relief=SUNKEN)
f2.pack(side = TOP,fill="x")

l= Label(f1,text="Project tkinter -VS CODE")
l.pack(pady=142)

l= Label(f2,text="Welcome to Chat APP")
l.pack()

root.mainloop()