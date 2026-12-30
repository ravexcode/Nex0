//Client side 
"use client";

//Next imports
import { useParams, useRouter } from "next/navigation";

//React imports
import { useEffect, useState, useRef } from "react";

//Hooks imports
import { getSessionStr } from "@/services/session.service";

//Client imports
import { saveTasksRequest } from "@/client/todo";

//Components imports
import SideBar from "@/components/dashboard/sidebar";
import SnackBar, { showSnackbar } from "@/components/ui/snackbar";

//Types imports
import { UserData, Task, ToDoList } from "@/types/user.types";

//Services imports
import { getUser } from "@/modules/user.module";
import LoadingDashboard from "@/components/screens/loading-screen";
import { ArrowLeftIcon, CheckIcon, Trash2Icon } from "lucide-react";

export default function ToDoListPage() {
  //Next settings
  const router = useRouter();
  const params = useParams();

  //States handler
  //User data
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  //Data statuses
  const [ toDoList, setToDoList ] = useState<ToDoList>();
  //Tasks
  const [ tasks, setTasks ] = useState<Array<Task>>();
  //Initial tasks (for prevent autosave)
  const [ initialTasks, setInitialTasks ] = useState<Array<Task>>();

  //New task values
  const [ taskName, setTaskName ] = useState<string>("");
  const [ taskCompleted, setTaskCompleted ] = useState<boolean>(false);

  //Snackbar
  const snackbar = useRef(null);

  //Data fetching form cache
  useEffect(() => {
    if(params.index === null || params.index === undefined) return router.push("/dashboard");

    async function GetData() {
      //Checks session status
      const token = getSessionStr();

      if(!token) return router.push('/auth/signin');

      //Sets data if there's no data cached
      const user_data = await getUser(router);

      if(!user_data) return router.push("/");

      //Sets the value of state
      setUser(user_data);

      setToDoList(user_data.to_do_list![Number(params.index)]);
      setTasks(user_data.to_do_list![Number(params.index)].tasks || []);
      setInitialTasks(user_data.to_do_list![Number(params.index)].tasks || []);

      return;
    }

    GetData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveToDoList = async() => {
    setIsLoading(true);

    const token = getSessionStr();

    if(!token) return router.push("/auth/signin");

    const res = await saveTasksRequest(
      token,
      Number(params.index),
      tasks || []
    );

    const data = res.data;

    if(res.status === 200) {
      showSnackbar(data.message, "valid", snackbar);
      setIsLoading(false);
      setInitialTasks(tasks);
      return;
    }

    showSnackbar(data.message, (res.status >= 500 ? "critic" : "warn"), snackbar);

    setIsLoading(false);
    return
  }

  return (
    user && toDoList ? (
      <div
      className="h-screen bg-background app-shell text-text overflow-hidden">
          <SideBar
          user={user} />
          <SnackBar
          ref={snackbar}/>

          <main
          className="flex flex-col w-full min-h-screen items-center justify-start relative overflow-auto">
            <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
              <div className="absolute left-1/2 top-1/2 aspect-square block w-200 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.02] blur-3xl" />
            </div>


            <section
            className="z-2 flex flex-col justify-center items-center w-full max-w-200">
              <button
              type="button"
              onClick={() => router.back()}
              className="p-2 flex gap-2 rounded-md duration-150 hover:bg-surface-hover mt-10 mr-auto w-30 cursor-pointer items-center justify-center">
                <ArrowLeftIcon
                size={20}
                strokeWidth={2} />

                Go back
              </button>
              <p
              className="text-2xl font-medium tracking-wider text-center mb-10 animate-fade-in-down">
                { toDoList.title } <br />
                <span
                className="text-lg font-light tracking-normal">
                  { toDoList.description }
                </span>
              </p>

              <section
              className="w-full rounded-md bg-surface flex justify-center items-center p-4 max-w-3xl my-1 gap-3 mb-10 animate-fade-in-up">
                <button
                className={`aspect-square w-7 flex items-center justify-center rounded-full border border-border cursor-pointer duration-200 hover:border-border-hover ${taskCompleted && "bg-main text-on-main"}`}
                type="button"
                onClick={() => {
                  setTaskCompleted(prev => prev ? false : true)
                }}>
                  {
                    taskCompleted && (
                      <CheckIcon
                      color="whitesmoke"
                      size={15}
                      strokeWidth={3}
                      className="animate-fade-in animate-duration-200" />
                    )
                  }
                </button>

                <input
                type="text"
                value={taskName}
                onChange={(e) => {
                  setTaskName(e.target.value)
                }}
                placeholder="e.g. Refactor App API..."
                className={`w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main duration-200 ${taskCompleted ? "line-through text-text/60" : "text-text"}`}
                onKeyDown={(e) => {
                  if(e.key === "Enter" && taskName && taskName.length > 0) {
                    setTasks( prev => [
                      ...prev || [],
                      {
                        title: taskName,
                        isCompleted: taskCompleted
                      }
                    ]);

                    setTaskName("");
                    setTaskCompleted(false);
                  }
                }} />

                <button
                type="button"
                className="text-sm p-1 flex justify-center items-center bg-main text-on-main duration-150 w-25 rounded-xl cursor-pointer hover:bg-main-hover disabled:hover:bg-main disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!taskName || taskName.length < 1}
                onClick={() => {
                  setTasks( prev => [
                    ...prev || [],
                    {
                      title: taskName,
                      isCompleted: taskCompleted
                    }
                  ]);

                  setTaskName("");
                  setTaskCompleted(false);
                }}>
                  Add task
                </button>
              </section>

              {
                tasks && tasks.length > 0 && tasks.map((task: Task, index: number) => 
                  <section
                  key={index}
                  className="w-full rounded-md bg-surface flex justify-center items-center p-4 max-w-3xl my-1 gap-3 border border-transparent duration-150 hover:border-main hover:-translate-y-1 cursor-pointer animate-fade-in-up"
                  onClick={() => {
                    setTasks(prev => 
                      prev?.map((prev_task, i) => 
                        i === index ? {
                          ...prev_task,
                          isCompleted: (prev_task.isCompleted ? false : true)
                        } : prev_task
                      )
                    )
                  }}>
                    <div
                    className={`aspect-square w-7 h-7 flex items-center justify-center rounded-full border border-border cursor-pointer duration-200 hover:border-border-hover ${task.isCompleted && "bg-main text-on-main"}`}>
                      {
                        task.isCompleted && (
                          <CheckIcon
                          color="whitesmoke"
                          size={15}
                          strokeWidth={3}
                          className="animate-fade-in animate-duration-200" />
                        )
                      }
                    </div>

                    <p
                    className={`w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main duration-200 ${task.isCompleted ? "line-through text-text/60" : "text-text"}`}>
                      { task.title }
                    </p>

                    <button
                    type="button"
                    className="ml-auto w-7 h-7 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.nativeEvent.stopPropagation();

                      setTasks( prev => 
                        prev?.filter((_, i) => i !== index)
                      );
                    }}>
                      <Trash2Icon
                      color="red"
                      size={22}
                      strokeWidth={1.5} />
                    </button>
                  </section>
                )
              }

              <button
              type="button"
              className={`w-30 p-2 bg-main text-on-main rounded-xl cursor-pointer duration-150 hover:bg-main-hover hover:-translate-y-1 mt-10 disabled:opacity-50 hover:disabled:bg-main hover:disabled:translate-y-0 animate-fade-in-up mb-10 ${tasks === initialTasks ? "disabled:cursor-not-allowed" : "disabled:cursor-wait"}`}
              onClick={handleSaveToDoList}
              disabled={isLoading || tasks === initialTasks}>
                Save
              </button>
            </section>
          </main>
      </div>
    ) : (
      <LoadingDashboard />
    )
  )
}