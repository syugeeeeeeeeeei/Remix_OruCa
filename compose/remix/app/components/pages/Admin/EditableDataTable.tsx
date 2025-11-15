import {
	TableCellProps,
	Td,
	Tr,
	useToast
} from "@chakra-ui/react";
import { useFetcher } from "@remix-run/react";
import type { Log, User } from '@ShardTypes/PrismaClient';
import { useEffect, useState } from "react";
import { Badge } from "~/components/Badge";
import { GenericDataTable } from "~/components/GenericDataTable";
import { DeleteDialog } from "./DeleteDialog";
import { NameInput } from "./NameInput";


type ClientLogWithUser = Omit<Log & { user: User | null }, 'updated_at' | 'user'> & {
	updated_at: string;
	user: (Omit<User, 'updated_at'> & { updated_at?: string }) | null;
};

interface EditableDataTableProps {
	data: ClientLogWithUser[];
}

// 1行ごとの状態とロジックを管理する内部コンポーネント
function EditableRow({ item }: { item: ClientLogWithUser }) {
	const [isEditing, setIsEditing] = useState(false);
	const fetcher = useFetcher<{ ok: boolean; message: string }>();
	const toast = useToast();
	const isSubmitting = fetcher.state === "submitting";

	useEffect(() => {
		if (fetcher.data) {
			toast({
				title: fetcher.data.message,
				status: fetcher.data.ok ? "success" : "error",
				duration: 3000,
				isClosable: true,
			});
			if (fetcher.data.ok) {
				setIsEditing(false);
			}
		}
	}, [fetcher.data, toast]);

	// セルの共通スタイル (レスポンシブ対応)
	const tdStyles: TableCellProps = {
		textAlign: "center" as const,
		fontSize: ["2xs", "md", "lg", "xl"],
		fontWeight: "bold",
		py: 2,
	};

	return (
		<Tr>
			<Td {...tdStyles}>{item.student_ID}</Td>
			<Td {...tdStyles}>
				<fetcher.Form method="post">
					<input type="hidden" name="student_ID" value={item.student_ID} />
					<NameInput
						initialName={item.user?.student_Name || ""}
						isEditing={isEditing}
						isSubmitting={isSubmitting}
						onEdit={() => setIsEditing(true)}
						onCancel={() => setIsEditing(false)}
					/>
				</fetcher.Form>
			</Td>
			<Td {...tdStyles}>
				<Badge isTrue={item.isInRoom} text={{ true: '在室', false: '不在' }} />
			</Td>
			<Td {...tdStyles}>
				<DeleteDialog
					student_ID={item.student_ID}
					student_Name={item.user?.student_Name || '未登録'}
				/>
			</Td>
		</Tr>
	);
}

export function EditableDataTable({ data }: EditableDataTableProps) {
	// テーブルの列定義
	const columns = [
		{ header: "学籍番号", key: "student_id" },
		{ header: "氏名 (編集可)", key: "student_name" },
		{ header: "状態", key: "status" },
		{ header: "操作", key: "actions" },
	];

	// 1行をどのように描画するかの関数
	const renderRow = (item: ClientLogWithUser) => (
		<EditableRow key={item.student_ID} item={item} />
	);

	return (
		<GenericDataTable
			columns={columns}
			data={data}
			renderRow={renderRow}
			containerProps={{ w: "100%", mt: 8 }} // コンテナに渡す固有のスタイル
		/>
	);
}