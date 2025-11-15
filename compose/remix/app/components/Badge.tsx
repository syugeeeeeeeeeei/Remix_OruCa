import { Box, HStack, Text } from "@chakra-ui/react";
import React from 'react';

interface BadgeProps {
	isTrue: boolean;
	text: {
		true: string;
		false: string;
	};
}

export const Badge: React.FC<BadgeProps> = ({ isTrue, text }) => {
	const colorScheme = isTrue ? "green" : "red";
	const message = isTrue ? text.true : text.false;

	return (
		<HStack
			border="1px solid"
			borderColor={`${colorScheme}.500`}
			backgroundColor={`${colorScheme}.100`}
			color={`${colorScheme}.700`}
			px={3}
			py={2}
			borderRadius="md"
			fontWeight="bold"
			spacing={2}
			display="inline-flex"
			alignItems="center"
			fontSize={["xs", null, "lg"]}
		>
			<Box w={["6px", "8px", "10px"]} h={["6px", "8px", "10px"]} borderRadius="full" bg={`${colorScheme}.500`} />
			<Text>{message}</Text>
		</HStack>
	);
}