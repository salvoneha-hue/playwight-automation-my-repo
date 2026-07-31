import { getWorkItem } from "../ado-fetch";

export default async function (args: { workItemId: string }) {
  const data = await getWorkItem(args.workItemId);

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}
