import {
	TableCellProps,
	Td,
	Tr
} from "@chakra-ui/react";
import type { Log, User } from '@ShardTypes/PrismaClient';
import { format } from 'date-fns';
import { useEffect, useState } from "react"; // ★★★ useRefを再度インポート ★★★
import { Badge } from "~/components/Badge";
import { GenericDataTable } from "~/components/GenericDataTable";
import { useWebSocketContext } from "~/contexts/WebSocketProvider";

// 型定義
type LogWithUser = Log & { user: User | null };
type ClientLogWithUser = Omit<LogWithUser, 'updated_at' | 'user'> & {
	updated_at: string;
	user: (Omit<User, 'updated_at'> & { updated_at?: string }) | null;
};
interface DataTableProps {
	initialData: ClientLogWithUser[];
}

export function DataTable({ initialData }: DataTableProps) {
	const [logs, setLogs] = useState<ClientLogWithUser[]>(initialData);
	const { lastJsonMessage } = useWebSocketContext();

	// ★★★ 音声再生ロジックを削除し、データ更新のみに責務を絞る ★★★
	useEffect(() => {
		if (lastJsonMessage && lastJsonMessage.type === "log/fetch") {
			// ★★★ 型アサーションを追加 ★★★
			setLogs(lastJsonMessage.payload.content as ClientLogWithUser[]);
		}
	}, [lastJsonMessage]);

	// テーブルの列定義
	const columns = [
		{ header: "学籍番号", key: "student_id" },
		{ header: "氏名", key: "student_name" },
		{ header: "状態", key: "status" },
		{ header: "最終更新", key: "updated_at" },
	];

	// 1行をどのように描画するかの関数
	const renderRow = (item: ClientLogWithUser) => {
		// セルの共通スタイル (レスポンシブ対応)
		const tdStyles: TableCellProps = {
			textAlign: "center" as const,
			fontSize: ["2xs", "md", "lg", "xl"],
			fontWeight: "bold",
			py: 2,
		};
		return (
			<Tr key={item.student_ID}>
				<Td {...tdStyles}>{item.student_ID}</Td>
				<Td {...tdStyles}>
					{item.user ? item.user.student_Name || "（未登録）" : "（ユーザー情報なし）"}
				</Td>
				<Td {...tdStyles} textAlign="center">
					<Badge isTrue={item.isInRoom} text={{ true: '在室', false: '不在' }} />
				</Td>
				<Td {...tdStyles}>{format(new Date(item.updated_at), "HH:mm:ss")}</Td>
			</Tr>
		)
	};

	return (
		<GenericDataTable
			columns={columns}
			data={logs}
			renderRow={renderRow}
		/>
	);
}

// 音声再生関数は変更なし
async function playBeep(hz: number, volume: number, length: number) {
	const audioCtx = new (window.AudioContext)();
	await audioCtx.resume();

	const oscillator = audioCtx.createOscillator();
	const gainNode = audioCtx.createGain();

	oscillator.type = "square";
	oscillator.frequency.setValueAtTime(hz, audioCtx.currentTime);
	gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
	oscillator.connect(gainNode);
	gainNode.connect(audioCtx.destination);

	oscillator.start();
	oscillator.stop(audioCtx.currentTime + length);
}