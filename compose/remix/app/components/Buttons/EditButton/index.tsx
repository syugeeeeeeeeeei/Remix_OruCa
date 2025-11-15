import { IconButton, type IconButtonProps } from "@chakra-ui/react";
import React from "react";
import { FaEdit } from "react-icons/fa";

export const EditButton: React.FC<IconButtonProps> = ({ ...props }) => {
	return (
		<IconButton
			icon={<FaEdit size={"1.5em"} />}
			size={["2xs", null, "md"]}
			variant="ghost"
			colorScheme="gray"
			style={{
				padding: "0",
			}}
			_hover={{ transform: "scale(1.1)" }}
			{...props}
		/>
	);
};