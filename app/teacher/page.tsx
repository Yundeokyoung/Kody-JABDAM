/* 선생님 페이지 */
"use client";
import { useEffect, useState } from "react";
import { Button } from "../components/atoms";

function getWeekdays(): string[] {
    const today = new Date();
    const day = today.getDay();

    const monday = new Date(today);
    const diff = day === 0 ? -6 : 1 - day;
    monday.setDate(today.getDate() + diff);

    const weekdays: string[] = [];

    for (let i = 0; i < 5; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);

        weekdays.push(`${date.getMonth() + 1}.${date.getDate()}`);
    }

    return weekdays;
}

export default function Teacher() {
    const [week, setWeek] = useState<string[]>([]);
    const [weekKey, setWeekKey] = useState("");

    useEffect(() => {
        const w = getWeekdays();
        setWeek(w);
        setWeekKey(w.join("-")); // 🔥 주 구분 key
    }, []);

    const periods = [
        "1교시", "2교시", "3교시", "4교시",
        "점심시간", "5교시", "6교시", "7교시"
    ];

    type Student = {
        name: string;
        type: string;
        value: string;
        day: number;
        period: number;
    };

    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);

    /*useEffect(() => {
    const fetchStudents = async () => {
        try {
            const res = await fetch("API Key");
            const data = await res.json();

            setStudents(data);
        } catch (error) {
            console.error("API 에러:", error);
            setStudents([]);
        } finally {
            setLoading(false);
        }
    };

    fetchStudents();
}, []);*/

    const getMessage = (student: Student) => {
        switch (student.type) {
            case "counseling":
                return `${student.value} 상담`;
            case "location":
                return `${student.value} 장소`;
            default:
                return student.value;
        }
    };

    const [schedule, setSchedule] = useState<
        Record<string, (string | null)[][]>
    >({});

    const currentSchedule =
        schedule[weekKey] ||
        Array.from({ length: 5 }, () => Array(8).fill(null));

    const handleConfirm = (student: Student) => {
        const { day, period } = student;

        setSchedule(prev => {
            const prevWeek =
                prev[weekKey] ||
                Array.from({ length: 5 }, () => Array(8).fill(null));

            const newWeek = prevWeek.map(row => [...row]);

            if (newWeek[day][period]) {
                alert("이미 신청된 시간입니다. 늦게 신청되어 자동 취소됩니다.");

                setStudents(prevStudents =>
                    prevStudents.filter(s => s !== student)
                );

                return prev;
            }

            newWeek[day][period] = student.name;

            setStudents(prevStudents =>
                prevStudents.filter(s => s !== student)
            );

            return {
                ...prev,
                [weekKey]: newWeek,
            };
        });
    };

    return (
        <div className="flex min-h-screen">
            <div className="w-1/4 bg-white my-15">
                {loading ? (
                    <p className="p-4 text-gray-400">불러오는 중...</p>
                ) : students.length === 0 ? (
                    <p className="p-4 text-gray-400">신청이 없습니다.</p>
                ) : (
                    students.map((student, idx) => (
                        <div key={idx} className="bg-white mx-1 p-4 mb-5 flex flex-col">
                            <p>
                                {student.name}님이 {getMessage(student)}을 신청하였습니다.
                                <br />
                                수락하시겠습니까?
                            </p>

                            <div className="flex justify-end gap-2 mt-4">
                                <Button
                                    className="p-2 h-9 w-16"
                                    content="취소"
                                    skin="cancel"
                                />
                                <Button
                                    className="p-2 h-9 w-16"
                                    content="확인"
                                    onClick={() => handleConfirm(student)}
                                />
                            </div>
                        </div>
                    ))
                )}
            </div>
            <div className="w-3/4 bg-[#F6F7F8]">
                <div className="max-w-[900px] mx-auto pl-20">
                    {/*요일*/}
                    <div className="text-[#A0A0A6] flex mt-20">
                        {["월", "화", "수", "목", "금"].map((d, i) => (
                            <p key={i} className="flex-1 text-center">{d}</p>
                        ))}
                    </div>
                    {/*날짜*/}
                    <div className="flex mt-4">
                        {week.map((date, index) => (
                            <div key={index} className="flex-1 text-center text-[#B9BBC8]">
                                {date}
                            </div>
                        ))}
                    </div>
                    <div className="mt-10 flex -ml-30">
                        {/* 교시 */}
                        <div className="w-[120px] flex-shrink-0 flex flex-col">
                            {periods.map((p, i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-end pr-4 text-sm text-[#B1B2B3]"
                                    style={{ height: "80px" }}
                                >
                                    {p}
                                </div>
                            ))}
                        </div>

                        {[0, 1, 2, 3, 4].map((j) => (
                            <div
                                key={j}
                                className="flex-1 border border-gray-200 rounded-lg overflow-hidden bg-white mx-1"
                            >
                                {periods.map((_, i) => (
                                    <div
                                        key={i}
                                        className={`flex flex-col ${i !== 0 ? "border-t border-gray-200" : ""}`}
                                        style={{ height: "80px" }}
                                    >
                                        <div className="flex-1 flex items-center justify-center text-sm">
                                            {currentSchedule[j][i] && (
                                                <span className="font-medium">
                                                    {currentSchedule[j][i]}
                                                </span>
                                            )}
                                        </div>
                                        <div style={{ borderTop: "1px dashed #D1D5DB" }} />
                                        <div className="flex-1" />
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}