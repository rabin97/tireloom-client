"use client";

import { Award, GraduationCap } from "lucide-react";

export function EducationCertifications() {
  return (
    <section>
      <div className="mb-6 px-1">
        <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
          Credentials
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Education */}
        <div className="app-deep-card rounded-[1.8rem] p-6 border border-slate-200/60 dark:border-slate-800 flex gap-4 items-start">
          <div className="p-3 bg-slate-100 rounded-2xl flex-shrink-0 text-slate-600">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">
              B.S. Media Studies & Communication
            </h3>
            <p className="text-sm font-semibold text-slate-700 mt-1">Stanford University</p>
            <p className="text-xs text-slate-500 mt-2">Class of 2018</p>
          </div>
        </div>

        {/* Certification */}
        <div className="app-deep-card rounded-[1.8rem] p-6 border border-slate-200/60 dark:border-slate-800 flex gap-4 items-start">
          <div className="p-3 bg-slate-100 rounded-2xl flex-shrink-0 text-slate-600">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">
              Advanced Product Marketing
            </h3>
            <p className="text-sm font-semibold text-slate-700 mt-1">Reforge</p>
            <p className="text-xs text-slate-500 mt-2 flex items-center gap-2">
              Issued Nov 2023 <span className="underline cursor-pointer text-cyan-600 hover:text-cyan-700">View credential</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
