import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { eliana, elias, profile } from "./people";
import { sharedWorkbook } from "./workbook";

const Directory = createContext(null);
export const useDirectory = () => useContext(Directory);

// Only the original two owners can read a row from members. Fail closed on
// lookup errors so a lost connection never falls through to a different space.
export async function resolveAccount(client, id) {
  const { data, error } = await client
    .from("members")
    .select("name")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (data) return { id, name: data.name };
  const result = await client.rpc("open_planner");
  if (result.error || !result.data?.personal)
    throw result.error ?? Error("No personal planner");
  return { id, name: "Personal", member: result.data };
}

function describe(member) {
  const people = member
    ? member.people.map(({ first, last }, i) =>
        profile("person-" + (i + 1), first, last),
      )
    : [eliana, elias];
  // If an admin removes a partner, keep the remaining person's seat stable
  // so previously saved ownership and check-in labels stay in the right column.
  if (member?.shared && people.length === 1) {
    const own = people[0];
    own.id = "person-" + member.seat;
    const other = profile("person-" + (3 - member.seat), "Former partner", "");
    people.splice(member.seat === 1 ? 1 : 0, 0, other);
  }
  const personal = member && people[member.seat - 1];
  if (
    member &&
    people.length === 2 &&
    people[0].firstName === people[1].firstName
  ) {
    const sameName = people[0].fullName === people[1].fullName;
    people.forEach((p, i) => {
      people[i] = {
        ...p,
        firstName: sameName ? p.firstName + " (" + (i + 1) + ")" : p.fullName,
      };
    });
  }
  const profiles = Object.fromEntries(people.map((p) => [p.id, p]));
  if (personal) profiles.Personal = personal;
  const firstName = (id) => profiles[id]?.firstName ?? id;
  return { people, profiles, firstName, ...sharedWorkbook(people) };
}

export function DirectoryProvider({ db, user, children }) {
  const [member, update] = useState(user.member);
  const current = useRef(0);
  const writing = useRef(false);
  const request = useCallback(
    async (name = "open_planner", args) => {
      if (writing.current) return;
      const serial = ++current.current;
      const write = name !== "open_planner";
      if (write) writing.current = true;
      try {
        const { data, error } = await db.rpc(name, args);
        if (error) throw error;
        if (serial === current.current)
          update((prev) =>
            JSON.stringify(prev) === JSON.stringify(data) ? prev : data,
          );
      } finally {
        if (write) writing.current = false;
      }
    },
    [db],
  );
  const solo = member && !member.shared;
  useEffect(() => {
    if (!solo) return;
    const refresh = () => {
      if (!document.hidden) request().catch(() => {});
    };
    const timer = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [solo, request]);
  const value = useMemo(
    () => ({ member, request, ...describe(member) }),
    [member, request],
  );
  return <Directory.Provider value={value}>{children}</Directory.Provider>;
}
