export async function load({ params }) {
	const post = await import(`../${params.slug}.svx`);
	const { title, isDemo } = post.metadata;
	const content = post.default;

	return {
		content,
		title,
		isDemo,
		slug: params.slug
	};
}
