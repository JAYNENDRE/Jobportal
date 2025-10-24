import { getSingleJob, updateHiringStatus } from "@/api/apijobs";
import useFetch from "@/hooks/use-fetch";
import { useUser, useAuth } from "@clerk/clerk-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@radix-ui/react-select";
import MDEditor from "@uiw/react-md-editor";
import { Briefcase, DoorOpen, MapPinIcon, DoorClosed } from "lucide-react";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { BarLoader } from "react-spinners";

const JobPage = () => {
  const { isLoaded, user } = useUser();
  const { getToken } = useAuth();
  const { id } = useParams();
  console.log("JobPage id from useParams:", id);

  const {
    loading: loadingJob,
    data: job,
    fn: fnJob,
  } = useFetch(getSingleJob, {
    job_id: id,
  });

  const { loading: loadingHiringStatus, fn: fnHiringStatus } = useFetch(
    updateHiringStatus,
    {
      job_id: id,
    }
  );

  // Remove useFetch for updateHiringStatus

  const handleStatuschange = async (value) => {
    const isOpen = value === "open";
    fnHiringStatus(isOpen).then(() => fnJob());
    const token = await getToken();
    console.log("Clerk token for Supabase:", token);
    await updateHiringStatus(token, { job_id: id }, isOpen);
    fnJob({ job_id: id });
  };

  useEffect(() => {
    if (isLoaded && id) {
      fnJob({ job_id: id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, id]);

  useEffect(() => {}, [job]);
  console.log("Job data fetched:", job);

  if (!isLoaded || loadingJob) {
    return <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />;
  }

  if (!job) {
    return <div>no job data found.</div>;
  }
  return (
    <div className="flex flex-col gap-8 mt-5">
      <div
        className="flex flex-col-reverse gap-6 md:flex-row justify-between items-center
    "
      >
        <h1 className="gradient-title font-extrabold pb-3 text-4xl sm:text-6xl">
          {job?.title}
        </h1>
        <img src={job?.company?.logo_url} className="h-12" alt={job?.title} />
      </div>
      <div className="flex justify-between">
        <div className="flex gap-2">
          <MapPinIcon />
          {job?.location}
        </div>
        <div className="flex gap-2">
          <Briefcase /> {job?.applications?.length} Applicants
        </div>
        <div className="flex gap-2">
          {job?.isOpen ? (
            <>
              <DoorOpen />
              Open
            </>
          ) : (
            <>
              <DoorClosed /> Closed
            </>
          )}
        </div>
      </div>
      {/* hriring status */}
      {job?.recruiter_id === user?.id ? (
        <Select onValueChange={handleStatuschange}>
          <SelectTrigger
            className={`w-full ${job?.isOpen ? "bg-green-950" : "bg-red-950"}`}
          >
            <SelectValue
              placeholder={
                job?.isOpen ? "Hiring Status (Open)" : "Hiring Status (Closed)"
              }
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      ) : (
        <div className="text-sm text-gray-500">
          You are not the recruiter for this job.
        </div>
      )}
      <h2 className="text-2xl sm:text-3xl font-bold">About the job</h2>
      <p className="sm:text-lg">{job?.description}</p>
      <h2 className="text-2xl sm:text-3xl font-bold">
        What we are looking for
      </h2>
      <MDEditor.Markdown
        source={job?.requirements}
        className="bg-transparent sm:text-lg"
      />
      {/* {render applications} */}
    </div>
  );
};

export default JobPage;
