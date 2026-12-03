import { useAppApi as e } from "@kirocrew/app-sdk";
import { Badge as t, Card as n, CardTitle as r, EmptyState as i, PageHeader as a, StatCard as o } from "@kirocrew/app-sdk/ui";
import { useEffect as s, useState as c } from "react";
import { Fragment as l, jsx as u, jsxs as d } from "react/jsx-runtime";
// ui/src/model.ts
var f = {
	waiting: "Waiting its turn",
	running: "Running",
	paused: "Paused, progress saved",
	held: "Held for the agent that crashed",
	done: "Done"
}, p = {
	critical: "Critical",
	normal: "Normal",
	can_wait: "Can wait"
}, m = [
	"running",
	"paused",
	"held",
	"waiting",
	"done"
];
function h(e, t = 25, n = 8) {
	let r = (t) => e.tasks.filter((e) => e.status === t).length, i = [...e.tasks].sort((e, t) => m.indexOf(e.status) - m.indexOf(t.status) || t.effectivePriority - e.effectivePriority || e.seq - t.seq).slice(0, t).map((e) => ({
		id: e.id,
		title: e.title,
		priority: p[e.priority],
		status: f[e.status],
		agent: e.owner ?? e.reservedFor ?? e.lastOwner ?? "",
		savedSteps: e.completedSteps.length
	})), a = r("running");
	return {
		lights: [
			{
				id: "comp-acty",
				label: "COMP ACTY",
				on: a > 0,
				meaning: "At least one agent is working."
			},
			{
				id: "1202",
				label: "1202 FULL",
				on: a >= e.capacity && r("waiting") + r("paused") > 0,
				meaning: "Every agent is busy and work is waiting or paused, progress saved."
			},
			{
				id: "1105",
				label: "1105 RATE",
				on: e.agents.some((t) => t.rateLimitedUntil !== null && t.rateLimitedUntil > e.now),
				meaning: "An agent hit \"too many requests\" and is being held back."
			},
			{
				id: "held",
				label: "HELD",
				on: r("held") > 0,
				meaning: "An agent went silent; its task is kept for it."
			}
		],
		mode: e.mode,
		busy: r("running"),
		capacity: e.capacity,
		waiting: r("waiting"),
		pausedOrHeld: r("paused") + r("held"),
		done: r("done"),
		latestAlarm: e.alarms.at(-1) ?? null,
		tasks: i,
		log: e.log.slice(-n).reverse().map((e) => e.sentence)
	};
}
// ui/src/App.tsx
var g = "Whatever the load and wherever the crash, the critical job finishes and saved progress is never lost.";
function _() {
	let f = e(), [p, m] = c(null), [_, v] = c(null);
	s(() => {
		let e = !0, t = async () => {
			try {
				let t = await f.get("/apps/hamilton/api/board");
				e && (m(t), v(null));
			} catch {
				e && v("HAMILTON is not answering. Check that the HAMILTON app is enabled; its service starts with the app.");
			}
		};
		t();
		let n = setInterval(t, 1500);
		return () => {
			e = !1, clearInterval(n);
		};
	}, []);
	let y = p ? h(p) : null;
	return /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u(a, {
		title: "HAMILTON",
		subtitle: g
	}), /* @__PURE__ */ d("div", {
		className: "px-6 pb-8 overflow-y-auto flex-1 min-h-0",
		children: [_ && /* @__PURE__ */ u(n, { children: /* @__PURE__ */ u("p", {
			role: "alert",
			className: "text-sm",
			children: _
		}) }), y && /* @__PURE__ */ d(l, { children: [
			/* @__PURE__ */ d("div", {
				className: "grid gap-3.5 grid-cols-[repeat(auto-fit,minmax(150px,1fr))] mb-6",
				children: [
					/* @__PURE__ */ u(o, {
						label: "Agents working",
						value: `${y.busy} of ${y.capacity}`,
						accent: !0
					}),
					/* @__PURE__ */ u(o, {
						label: "Waiting",
						value: y.waiting
					}),
					/* @__PURE__ */ u(o, {
						label: "Paused, progress saved",
						value: y.pausedOrHeld
					}),
					/* @__PURE__ */ u(o, {
						label: "Done",
						value: y.done
					})
				]
			}),
			/* @__PURE__ */ u("ul", {
				"aria-label": "Warning lights",
				className: "flex flex-wrap gap-2 mb-4",
				children: y.lights.map((e) => /* @__PURE__ */ d("li", {
					title: e.meaning,
					style: {
						padding: "6px 10px",
						borderRadius: 6,
						fontFamily: "ui-monospace, monospace",
						fontSize: 13,
						fontWeight: 700,
						background: e.on ? "#f5b829" : "transparent",
						color: e.on ? "#1a1300" : "inherit",
						border: "1px solid currentColor",
						opacity: e.on ? 1 : .6
					},
					children: [
						e.label,
						" ",
						/* @__PURE__ */ d("span", {
							className: "sr-only",
							children: [
								e.on ? "on" : "off",
								": ",
								e.meaning
							]
						})
					]
				}, e.id))
			}),
			/* @__PURE__ */ d(n, { children: [/* @__PURE__ */ u(r, { children: "Latest alarm" }), y.latestAlarm ? /* @__PURE__ */ d("div", {
				"aria-live": "polite",
				children: [/* @__PURE__ */ d("p", {
					className: "text-sm",
					children: [
						/* @__PURE__ */ d(t, { children: [
							y.latestAlarm.display,
							" · ",
							y.latestAlarm.level
						] }),
						" ",
						y.latestAlarm.sentence
					]
				}), /* @__PURE__ */ d("p", {
					className: "text-sm text-muted",
					children: ["What to do: ", y.latestAlarm.whatToDo]
				})]
			}) : /* @__PURE__ */ d("p", {
				className: "text-sm text-muted",
				children: ["No alarms. ", y.mode === "off" ? "HAMILTON is off: work is handed out in arrival order." : "Every call so far was routine."]
			})] }),
			/* @__PURE__ */ u("div", {
				className: "mt-4",
				children: /* @__PURE__ */ d(n, { children: [/* @__PURE__ */ u(r, { children: "Job board" }), y.tasks.length === 0 ? /* @__PURE__ */ u(i, {
					title: "No tasks yet",
					description: "Agents with the hamilton-checkin skill ask HAMILTON for work. Tasks added through the HAMILTON tools appear here."
				}) : /* @__PURE__ */ d("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ u("thead", { children: /* @__PURE__ */ d("tr", { children: [
						/* @__PURE__ */ u("th", {
							className: "text-left",
							children: "Task"
						}),
						/* @__PURE__ */ u("th", {
							className: "text-left",
							children: "Priority"
						}),
						/* @__PURE__ */ u("th", {
							className: "text-left",
							children: "Status"
						}),
						/* @__PURE__ */ u("th", {
							className: "text-left",
							children: "Agent"
						}),
						/* @__PURE__ */ u("th", {
							className: "text-left",
							children: "Saved steps"
						})
					] }) }), /* @__PURE__ */ u("tbody", { children: y.tasks.map((e) => /* @__PURE__ */ d("tr", { children: [
						/* @__PURE__ */ u("td", { children: e.title }),
						/* @__PURE__ */ u("td", { children: e.priority }),
						/* @__PURE__ */ u("td", { children: e.status }),
						/* @__PURE__ */ u("td", { children: e.agent }),
						/* @__PURE__ */ u("td", { children: e.savedSteps })
					] }, e.id)) })]
				})] })
			}),
			/* @__PURE__ */ u("div", {
				className: "mt-4",
				children: /* @__PURE__ */ d(n, { children: [/* @__PURE__ */ u(r, { children: "What HAMILTON did" }), /* @__PURE__ */ u("ul", {
					className: "text-sm",
					children: y.log.map((e, t) => /* @__PURE__ */ u("li", { children: e }, t))
				})] })
			})
		] })]
	})] });
}
export { _ as default };
