import { Box, Button, Heading, Text, VStack } from "@chakra-ui/react";
import {
	redirect,
	type ActionFunctionArgs,
	type LoaderFunctionArgs,
} from "@remix-run/node";
import { Form, useLoaderData } from "@remix-run/react";
import { z } from "zod";
import { HomeButton } from "~/components/Buttons/HomeButton";
import { ReturnButton } from "~/components/Buttons/ReturnButton";
import { HeadBar } from "~/components/HeadBar";
import { EditableDataTable } from "~/components/pages/Admin/EditableDataTable";
import { getApiClient } from "~/lib/api.server";
import { commitSession, destroySession, getSession, requireAuth } from "~/lib/auth.server";

// Zodスキーマ定義
const updateNameSchema = z.object({
	intent: z.literal("updateName"),
	student_ID: z.string().min(1),
	student_Name: z.string().min(1, "名前を入力してください"),
});
const deleteUserSchema = z.object({
	intent: z.literal("deleteUser"),
	student_ID: z.string().min(1),
});
const logoutSchema = z.object({
	intent: z.literal("logout"),
});
const actionSchema = z.discriminatedUnion("intent", [
	updateNameSchema,
	deleteUserSchema,
	logoutSchema,
]);

// loaderは変更なし
export async function loader({ request }: LoaderFunctionArgs) {
	const token = await requireAuth(request);
	const session = await getSession(request.headers.get("Cookie"));
	const api = getApiClient(token);
	const successMessage = session.get("success") || null;
	try {
		const { users } = await api.getUsers();
		return Response.json({ users, successMessage }, {
			headers: { "Set-Cookie": await commitSession(session) }
		});
	} catch (error) {
		if (error instanceof Response && (error.status === 401 || error.status === 403)) {
			return redirect("/admin", {
				headers: { "Set-Cookie": await destroySession(session) }
			});
		}
		throw error;
	}
}

// ★★★ actionを修正 ★★★
export async function action({ request }: ActionFunctionArgs) {
	const token = await requireAuth(request);
	const api = getApiClient(token);
	const formData = await request.formData();
	const fields = Object.fromEntries(formData.entries());
	const validationResult = actionSchema.safeParse(fields);

	if (!validationResult.success) {
		return Response.json({ ok: false, message: "無効なリクエストです。", errors: validationResult.error.flatten() }, { status: 400 });
	}

	const { intent } = validationResult.data;

	try {
		// ログアウト処理はページ遷移を伴うため、redirectのまま
		if (intent === "logout") {
			const session = await getSession(request.headers.get("Cookie"));
			return redirect("/admin", {
				headers: { "Set-Cookie": await destroySession(session) },
			});
		}

		// ユーザー名更新処理
		if (intent === "updateName") {
			const { student_ID, student_Name } = validationResult.data;
			await api.updateUserName(student_ID, student_Name);
			// ★★★ 結果をJSONで返す ★★★
			return Response.json({ ok: true, message: "ユーザー名を更新しました" });
		}
		// ユーザー削除処理 (ページが再読み込みされるのでこのままでもOK)
		else if (intent === "deleteUser") {
			const { student_ID } = validationResult.data;
			await api.deleteUser(student_ID);
			return Response.json({ ok: true, message: "ユーザーを削除しました" });
		}

		return Response.json({ ok: false, message: "不明な操作です" }, { status: 400 });

	} catch (error) {
		const message = error instanceof Error ? error.message : "サーバーエラーが発生しました";
		return Response.json({ ok: false, message: `更新に失敗しました: ${message}` }, { status: 500 });
	}
}

// コンポーネント部分は変更なし
export default function SettingsPage() {
	const { users } = useLoaderData<typeof loader>();
	return (
		<HeadBar
			otherElements={[
				<ReturnButton address="/admin" />,
				<HomeButton address="/" />,
				<Form method="post">
					<Button type="submit" name="intent" value="logout" colorScheme="red">
						ログアウト
					</Button>
				</Form>,
			]}
		>
			<Box w="100%" h="100%" px="5%" py={["6%", null, "3%"]}>
				<VStack align="start" spacing={2}>
					<Heading size="lg">管理者用ページ</Heading>
					<Text>ユーザー情報の編集や削除ができます。</Text>
					<EditableDataTable data={users || []} />
				</VStack>
			</Box>
		</HeadBar>
	);
}