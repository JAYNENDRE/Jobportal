import { useUser } from "@clerk/clerk-react";
import { Card, CardHeader, CardTitle, CardContent } from "./card";
import { MapPinIcon, Trash2Icon, Heart, HeartIcon } from "lucide-react";
import { Button } from "./button";
import { CardFooter } from "./card";
import { Link } from "react-router-dom";
import { saveJob } from "@/api/apijobs";
import useFetch from "@/hooks/use-fetch";
import { useEffect, useState } from "react";

const JobCard = ({
  job,
  isMyJob = false,
  savedInit = false,
  onJobSaved = () => {},
  onDeleteJob,
}) => {
  const [saved, setSaved] = useState(savedInit);
  const {
    fn: fnSavedJob,
    data: savedJob,
    loading: loadingSavedJob,
  } = useFetch(saveJob, { alreadySaved: saved });

  const { user } = useUser();
  const handleSaveJob = async () => {
    await fnSavedJob({
      user_id: user.id,
      job_id: job.id,
    });
    onJobSaved();
  };

  useEffect(() => {
    if (savedJob !== undefined) setSaved(savedJob?.length > 0);
  }, [savedJob]);

  // Get company logo URL - handle both logo_url and path fields
  const getCompanyLogo = () => {
    if (job?.company?.logo_url) {
      return job.company.logo_url;
    }
    if (job?.company?.path) {
      return job.company.path;
    }
    return null;
  };

  const companyLogo = getCompanyLogo();

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="flex justify-between font-bold">
          {job.title}
          {isMyJob && (
            <Trash2Icon
              fill="red"
              size={18}
              className="text-red-300 cursor-pointer"
              onClick={() => onDeleteJob(job.id)} // Pass job ID
            />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 flex-1">
        <div className="flex justify-between items-center">
          {companyLogo ? (
            <img
              src={companyLogo}
              alt={`${job.company?.name || "Company"} logo`}
              className="h-8 w-auto object-contain"
              onError={(e) => {
                e.target.style.display = "none";
                // Show company name as fallback
                const fallbackElement = document.createElement("span");
                fallbackElement.className = "text-sm font-medium text-gray-600";
                fallbackElement.textContent = job.company?.name || "Company";
                e.target.parentNode.appendChild(fallbackElement);
              }}
            />
          ) : job.company?.name ? (
            <span className="text-sm font-medium text-gray-600">
              {job.company.name}
            </span>
          ) : null}
          <div className="flex gap-2 items-center">
            <MapPinIcon size={15} /> {job.location}
          </div>
        </div>
        <hr />
        {job.description.substring(0, job.description.indexOf("."))}.
      </CardContent>
      <CardFooter className="flex gap-2">
        <Link to={`/job/${job.id}`} className="flex-1">
          <Button variant="secondary" className="w-full">
            More Details
          </Button>
        </Link>

        {!isMyJob && (
          <Button
            variant="outline"
            className="w-15"
            onClick={handleSaveJob}
            disabled={loadingSavedJob}
          >
            {saved ? (
              <HeartIcon size={15} stroke="red" fill="red" />
            ) : (
              <HeartIcon size={15} stroke="red" />
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default JobCard;

// import { useUser } from "@clerk/clerk-react";
// import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "./card";
// import { MapPinIcon, Trash2Icon, HeartIcon } from "lucide-react";
// import { Button } from "./button";
// import { Link } from "react-router-dom";
// import { saveJob } from "@/api/apijobs";
// import useFetch from "@/hooks/use-fetch";
// import { useEffect, useState } from "react";

// const JobCard = ({
//   job,
//   isMyJob = false,
//   savedInit = false,
//   onJobSaved = () => {},
//   onDeleteJob,
// }) => {
//   const [saved, setSaved] = useState(savedInit);

//   const {
//     fn: fnSavedJob,
//     data: savedJob,
//     loading: loadingSavedJob,
//   } = useFetch(saveJob, { alreadySaved: saved });

//   const { user } = useUser();

//   const handleSaveJob = async () => {
//     await fnSavedJob({
//       user_id: user.id,
//       job_id: job.id,
//     });
//     onJobSaved();
//   };

//   useEffect(() => {
//     if (savedJob !== undefined) setSaved(savedJob?.length > 0);
//   }, [savedJob]); // ✅ Fixed dependency

//   console.log("Job Data:", job);
//   console.log("Company Data:", job.company);
//   console.log("Company Logo URL:", job.company?.logo_url);

//   return (
//     <Card className="flex flex-col">
//       <CardHeader>
//         <CardTitle className="flex justify-between font-bold">
//           {job.title}
//           {isMyJob && (
//             <Trash2Icon
//               fill="red"
//               size={18}
//               className="text-red-300 cursor-pointer"
//               onClick={() => onDeleteJob(job.id)} // ✅ Fixed delete
//             />
//           )}
//         </CardTitle>
//       </CardHeader>
//       <CardContent className="flex flex-col gap-4 flex-1">
//         <div className="flex justify-between">
//           {job?.company?.logo_url && (
//             <img
//               src={job.company.logo_url}
//               className="h-6"
//               alt="Company Logo"
//             />
//           )}{" "}
//           {/* ✅ Fixed */}
//           <div className="flex gap-2 items-center">
//             <MapPinIcon size={15} /> {job.location}
//           </div>
//         </div>
//         <hr />
//         {job.description.substring(0, job.description.indexOf("."))}.
//       </CardContent>
//       <CardFooter className="flex gap-2">
//         <Link to={`/job/${job.id}`} className="flex-1">
//           <Button variant="secondary" className="w-full">
//             More Details
//           </Button>
//         </Link>

//         {!isMyJob && (
//           <Button
//             variant="outline"
//             className="w-15"
//             onClick={handleSaveJob}
//             disabled={loadingSavedJob}
//           >
//             {saved ? (
//               <HeartIcon size={15} fill="red" stroke="red" /> // ✅ Fixed filled heart
//             ) : (
//               <HeartIcon size={15} stroke="red" /> // ✅ Fixed outlined heart
//             )}
//           </Button>
//         )}
//       </CardFooter>
//     </Card>
//   );
// };

// export default JobCard;
