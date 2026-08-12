import { Link } from "react-router-dom";
import type { MissingPerson } from "@/types";

export default function PersonCard({ person, onClick }: { person: MissingPerson; onClick?: () => void }) {
  const genderColor = person.gender === "male" ? "border-blue-500" : "border-red-500";
  const genderBg = person.gender === "male" ? "bg-blue-500 text-white" : "bg-red-500 text-white";
  const genderLabel = person.gender === "male" ? "男" : "女";

  const content = (
    <>
      <div className="relative w-16 h-16 sm:w-16 sm:h-16">
        <div className={`w-full h-full rounded-full overflow-hidden border-2 ${genderColor}`}>
          <img
            src={person.image || `https://picsum.photos/seed/${person.id}/100/100`}
            alt={person.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className={`absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 border-white ${genderBg}`}>
          {genderLabel}
        </div>
      </div>
      <div className="mt-1 text-center text-xs text-gray-700 leading-tight">
        <div>{person.city || person.province}</div>
        <div className="font-medium">{person.name}</div>
      </div>
    </>
  );

  if (onClick) {
    return (
      <button onClick={onClick} className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity">
        {content}
      </button>
    );
  }

  return (
    <Link
      to={`/detail/${person.id}`}
      className="flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity group"
    >
      {content}
    </Link>
  );
}
