import { useSession } from "@clerk/clerk-react";
import { useState, useCallback } from "react";

const useFetch = (cb) => {
  const [data, setData] = useState(undefined);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);

  const { session } = useSession();

  const fn = useCallback(
    async (params = {}) => {
      setLoading(true);
      setError(null);

      try {
        const supabaseAccessToken = await session.getToken({
          template: "supabase",
        });
        const response = await cb(supabaseAccessToken, params);
        setData(response);
        setError(null);
      } catch (error) {
        setError(error);
      } finally {
        setLoading(false);
      }
    },
    [cb, session]
  );

  return { data, loading, error, fn };
};

export default useFetch;
