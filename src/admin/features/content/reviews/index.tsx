import { Heading } from "@/admin/components/layout/heading";
import { ReviewsTab } from "./reviews-tab";

/** CMS › Reviews: biblioteca de reseñas compartida (carrusel de home, servicios, ciudades, about y contacto). */
export default function ReviewsPage() {
	return (
		<div className="space-y-6">
			<Heading title="Reviews" description="Customer reviews shown in the carousel on the home, service, city, about and contact pages." />
			<ReviewsTab />
		</div>
	);
}
