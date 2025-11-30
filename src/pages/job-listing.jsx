import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import JobCard from "@/components/ui/job-card";
import { useUser } from "@clerk/clerk-react";
import useFetch from "@/hooks/use-fetch";
import { useState, useEffect } from "react";
import { BarLoader } from "react-spinners";
import { getCompanies } from "@/api/apiCompanies";
import { getJobs } from "@/api/apijobs";
import localCompanies from "@/data/companies.json";
import {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
} from "@/components/ui/select";
import { State } from "country-state-city";

const JobListing = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [company_id, setCompany_id] = useState("");
  const { isLoaded } = useUser();

  // ✅ Fetch jobs using useFetch
  const { fn: fnJobs, data: rawJobs, loading: loadingJobs } = useFetch(getJobs);

  // ✅ Fetch companies using useFetch
  const { fn: fnCompanies, data: apiCompanies = [] } = useFetch(getCompanies);

  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    if (rawJobs) {
      const enrichedJobs = rawJobs.map((job) => {
        // First check if job already has company data from Supabase
        if (job.company) {
          return {
            ...job,
            company: job.company,
          };
        }

        // If no company data in job, try to find from API response
        let company = apiCompanies.find((c) => c.id === job.company_id);

        // If no company found in API, try to find in local companies data
        if (!company && job.company_id) {
          company = localCompanies.find((c) => c.id === job.company_id);
        }

        // 🔧 TEMPORARY FIX: Manual override for specific job titles
        if (job.title.toLowerCase().includes("frontend developer")) {
          // Force Google for frontend developer jobs
          company = localCompanies.find((c) => c.name === "google");
        } else if (job.title.toLowerCase().includes("backend developer")) {
          // Force Microsoft for backend developer jobs
          company = localCompanies.find((c) => c.name === "microsoft.webp");
        } else if (job.title.toLowerCase().includes("full stack")) {
          // Force Meta for full stack jobs
          company = localCompanies.find((c) => c.name === "meta");
        }

        // Fallback: return job with empty company data
        return {
          ...job,
          company: company || {},
        };
      });
      setJobs(enrichedJobs);
    }
  }, [rawJobs, apiCompanies]);

  // ✅ Fetch Jobs when filters change
  useEffect(() => {
    if (isLoaded) {
      fnJobs({ location, company_id, searchQuery });
    }
  }, [isLoaded, location, company_id, searchQuery]); // ✅ Trigger only when filters change

  // ✅ Fetch companies once when loaded
  useEffect(() => {
    if (isLoaded) {
      fnCompanies(); // Load companies when the user is loaded
    }
  }, [isLoaded]);

  // ✅ Handle Search Form Submission
  const handleSearch = (e) => {
    e.preventDefault();
    let formData = new FormData(e.target);
    const query = formData.get("search-query");
    setSearchQuery(query); // This will trigger the useEffect to fetch jobs
  };

  const clearFilters = () => {
    setSearchQuery("");
    setCompany_id("");
    setLocation("");
  };

  // Combine API companies with local companies for the dropdown
  const allCompanies = [
    ...apiCompanies,
    ...localCompanies.filter(
      (local) => !apiCompanies.some((api) => api.id === local.id)
    ),
  ];

  if (!isLoaded) {
    return <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />;
  }

  return (
    <div>
      <h1 className="gradient-title font-extrabold text-6xl sm:text-7xl text-center pb-8">
        Latest Jobs
      </h1>

      {/* 🔍 Search Bar */}
      <form onSubmit={handleSearch} className="h-14 flex items-center m-3">
        <Input
          type="text"
          placeholder="Search Jobs by Title.."
          name="search-query"
          className="h-full flex-1 px-4 text-md"
        />
        <Button type="submit" className="h-full sm:w-28" variant="blue">
          Search
        </Button>
      </form>
      <div className="flex flex-col sm:flex-row gap-2">
        <Select value={location} onValueChange={(value) => setLocation(value)}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Location" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {State.getStatesOfCountry("IN").map(({ name }) => {
                return (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                );
              })}
            </SelectGroup>
          </SelectContent>
        </Select>
        {allCompanies.length > 0 ? (
          <Select
            value={company_id}
            onValueChange={(value) => setCompany_id(value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Filter by Company" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {allCompanies.map(({ name, id }) => {
                  return (
                    <SelectItem key={id} value={id}>
                      {name}
                    </SelectItem>
                  );
                })}
              </SelectGroup>
            </SelectContent>
          </Select>
        ) : (
          <p>Loading companies...</p>
        )}
        <Button
          onClick={clearFilters}
          variant="destructive"
          className="sm:w-1/2"
        >
          Clear Filters
        </Button>
      </div>

      {/* 🔄 Show Loading Indicator */}
      {loadingJobs && (
        <BarLoader className="mb-4" width={"100%"} color="#36d7b7" />
      )}

      {/* 📝 Display Jobs */}
      {!loadingJobs && (
        <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs?.length ? (
            jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                savedInit={job?.saved?.length > 0}
              />
            ))
          ) : (
            <div>No Jobs Found</div>
          )}
        </div>
      )}
    </div>
  );
};

export default JobListing;
