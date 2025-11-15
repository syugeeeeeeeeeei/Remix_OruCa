import { IconButton } from "@chakra-ui/react";
import { Link } from "@remix-run/react";
import { BsArrowReturnLeft } from "react-icons/bs";

interface ReturnButtonProps {
	address: string;
}

export const ReturnButton: React.FC<ReturnButtonProps> = ({ address }) => {
	return (
		<IconButton
			as={Link}
			to={address}
			aria-label="Return to Previous Page"
			icon={<BsArrowReturnLeft />}
			size={["md", null, "lg"]}
			backgroundColor="red.500"
			color="white"
			variant="solid"
			shadow="md"
			rounded={"lg"}
			style={{ padding: "0" }}
			transition="transform 0.6s ease-in-out"
			_hover={{
				transform: 'rotate(-360deg)',
				backgroundColor: "red.600"
			}}
		/>
	);
};