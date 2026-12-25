import { useState } from "react";
import { Icon } from "../../showcase/icons";
import {
    Avatar,
    Button,
    Dialog,
    EmptyState,
    RatingBars,
    Section,
    Stack,
    StarPicker,
    Stars,
    Text,
    TextArea,
} from "../../src";
import { average, type Review } from "./data";

const SHOWN_FIRST = 3;

type ReviewsProps = {
    /** Who they are about. */
    name: string;
    reviews: Review[];
    onAdd: (review: Review) => void;
};

export function Reviews({ name, reviews, onAdd }: ReviewsProps) {
    const [showsAll, setShowsAll] = useState(false);
    const [isWriting, setIsWriting] = useState(false);
    const stars = reviews.map((review) => review.stars);
    const shown = showsAll ? reviews : reviews.slice(0, SHOWN_FIRST);
    const writeButton = (
        <Button variant="outlined" onClick={() => setIsWriting(true)}>
            Write a review
        </Button>
    );

    return (
        <Section title={`Reviews of ${name}`} titleKind="heading" actions={reviews.length > 0 && writeButton}>
            {reviews.length === 0 && (
                <EmptyState
                    icon={<Icon name="star" />}
                    title="No reviews yet"
                    note="Bought something? Yours would be the first."
                >
                    {writeButton}
                </EmptyState>
            )}
            {reviews.length > 0 && (
                <Stack gap={24}>
                    <div className="rating-summary">
                        <Stack gap={4}>
                            <Text kind="display">{average(stars).toFixed(1)}</Text>
                            <Stars value={average(stars)} />
                            <Text kind="small">
                                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                            </Text>
                        </Stack>
                        <RatingBars ratings={stars} />
                    </div>
                    <Stack as="ul" gap={24}>
                        {shown.map((review, index) => (
                            <ReviewRow key={reviews.length - index} review={review} />
                        ))}
                    </Stack>
                    {shown.length < reviews.length && (
                        <div>
                            <Button variant="outlined" onClick={() => setShowsAll(true)}>
                                Show all {reviews.length}
                            </Button>
                        </div>
                    )}
                </Stack>
            )}
            <Dialog aria-label={`Review ${name}`} isOpen={isWriting} onClose={() => setIsWriting(false)}>
                <ReviewForm
                    name={name}
                    onCancel={() => setIsWriting(false)}
                    onPost={(review) => {
                        onAdd(review);
                        setIsWriting(false);
                    }}
                />
            </Dialog>
        </Section>
    );
}

function ReviewRow({ review }: { review: Review }) {
    return (
        <li className="review">
            <Avatar name={review.name} />
            <div>
                <Stack direction="row" gap={8} isWrapping>
                    <Text as="span" kind="heading">
                        {review.name}
                    </Text>
                    <Stars value={review.stars} />
                    <Text as="span" kind="small">
                        {review.date}
                    </Text>
                </Stack>
                {review.text && <Text tone="muted">{review.text}</Text>}
            </div>
        </li>
    );
}

type ReviewFormProps = {
    name: string;
    onCancel: () => void;
    onPost: (review: Review) => void;
};

function ReviewForm({ name, onCancel, onPost }: ReviewFormProps) {
    const [stars, setStars] = useState<number>();
    const [text, setText] = useState("");

    function post() {
        if (stars) {
            onPost({ name: "You", stars, date: "Today", text: text.trim() });
        }
    }

    return (
        <Stack className="form" gap={16}>
            <Text as="h2" kind="title">
                How was it with {name}?
            </Text>
            <StarPicker aria-label="Stars" value={stars} onChange={setStars} />
            <TextArea
                label="What should others know?"
                rows={3}
                value={text}
                onChange={setText}
            />
            <Stack direction="row" gap={8} justify="end">
                <Button onClick={onCancel}>Cancel</Button>
                <Button variant="primary" disabled={!stars} onClick={post}>
                    Post
                </Button>
            </Stack>
        </Stack>
    );
}
