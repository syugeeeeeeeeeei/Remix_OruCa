import {
	Table,
	TableColumnHeaderProps,
	TableContainer,
	TableContainerProps,
	Tbody,
	Th,
	Thead,
	Tr
} from "@chakra-ui/react";
import React from "react";

// 列定義の型にwidthプロパティを追加
interface ColumnDefinition {
	header: string;
	key: string;
	width?: string; // ★★★ 列幅を指定するためのプロパティを追加 ★★★
}

interface GenericDataTableProps<T> {
	columns: ColumnDefinition[];
	data: T[];
	renderRow: (item: T) => React.ReactNode;
	containerProps?: TableContainerProps;
}

export function GenericDataTable<T extends { student_ID: string }>({
	columns,
	data,
	renderRow,
	containerProps,
}: GenericDataTableProps<T>) {

	const thStyles: TableColumnHeaderProps = {
		color: "gray.100",
		bg: "rgb(43, 37, 108)",
		textAlign: "center" as const,
		fontSize: ["xs", null, "lg"],
		p: 3,
	};

	return (
		<TableContainer borderWidth="2px" rounded="md" shadow="md" {...containerProps}>
			{/* ★★★ tableLayout="fixed" を追加して列幅を固定 ★★★ */}
			<Table variant="simple" style={{ tableLayout: "fixed" }}>
				<Thead>
					<Tr>
						{columns.map((column) => (
							// ★★★ Thにwidthプロパティを適用 ★★★
							<Th key={column.key} {...thStyles} w={column.width}>{column.header}</Th>
						))}
					</Tr>
				</Thead>
				<Tbody>
					{data.map((item) => renderRow(item))}
				</Tbody>
			</Table>
		</TableContainer>
	);
}