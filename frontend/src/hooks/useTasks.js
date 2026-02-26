import { useState, useEffect, useCallback, useRef } from "react";
import {
  getToday,
  createTask,
  completeTask,
  toggleFocus,
  deleteTask,
  updateTask,
  getWeeklyInsight,
} from "../api";
import { useWebSocket } from "./useWebSocket";

export function useTasks() {
  const [today, setToday] = useState({
    focus: [],
    routines: [],
    suggested: [],
  });
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);
  const isMounted = useRef(true);

  const fetchToday = useCallback(async () => {
    setLoading(true);
    try {
      const [todayRes, insightRes] = await Promise.all([
        getToday(),
        getWeeklyInsight(),
      ]);
      if (!isMounted.current) return;
      setToday(todayRes.data);
      setInsight(insightRes.data);
    } catch (e) {
      console.error("fetchToday error:", e);
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, []); // eslint-disable-line

  // fetch on mount
  useEffect(() => {
    isMounted.current = true;
    fetchToday();
    return () => {
      isMounted.current = false;
    };
  }, []); // eslint-disable-line

  // WebSocket
  const handleWsMessage = useCallback(() => {
    fetchToday();
  }, [fetchToday]);
  useWebSocket(handleWsMessage);

  const addTask = async (data) => {
    const res = await createTask(data);
    await fetchToday();
    return res.data;
  };

  const doneTask = async (id, undo = false) => {
    await completeTask(id, undo);
    await fetchToday();
  };

  const pinTask = async (id) => {
    try {
      await toggleFocus(id);
      await fetchToday();
    } catch (e) {
      if (e.response?.status === 400) alert(e.response.data.error);
    }
  };

  const removeTask = async (id) => {
    await deleteTask(id);
    await fetchToday();
  };

  const editTask = async (id, data) => {
    await updateTask(id, data);
    await fetchToday();
  };

  return {
    today,
    insight,
    loading,
    addTask,
    doneTask,
    pinTask,
    removeTask,
    editTask,
    refetch: fetchToday,
  };
}
