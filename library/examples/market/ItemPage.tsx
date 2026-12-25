import { type ReactNode, useState } from "react";
import { Icon } from "../../showcase/icons";
import {
    Avatar,
    Button,
    Dialog,
    FilePreview,
    Notice,
    NumberField,
    Page,
    Rating,
    Section,
    SettingRow,
    Stack,
    Tag,
    Text,
    TextArea,
} from "../../src";
import { average, formatDaysAgo, type Listing, type Review, type Seller } from "./data";
import { Reviews } from "./Reviews";

type ItemPageProps = {
    item: Listing;
    seller: Seller;
    isSaved: boolean;
    onSavedChange: (isSaved: boolean) => void;
    onAddReview: (review: Review) => void;
    /** After a message was sent. */
    onSent: () => void;
    /** Other things from the same person. */
    children?: ReactNode;
};

export function ItemPage({ item, seller, isSaved, onSavedChange, onAddReview, onSent, children }: ItemPageProps) {
    const [count, setCount] = useState(1);
    const [isAsking, setIsAsking] = useState(false);
    const firstName = seller.name.split(" ")[0];
    const stars = seller.reviews.map((review) => review.stars);

    function send() {
        setIsAsking(false);
        onSent();
    }

    return (
        <Page width="wide">
            <Stack gap={36}>
                <div className="item">
                    <Gallery photos={item.photos} />
                    <Stack gap={24}>
                        <Stack gap={8}>
                            <Text as="h2" kind="title">
                                {item.title}
                            </Text>
                            <Text kind="display">${item.price}</Text>
                            <Stack direction="row" gap={8} isWrapping>
                                <Tag>{item.condition}</Tag>
                                {item.isReserved && <Tag color="#e49950">Reserved</Tag>}
                                <Text as="span" kind="note">
                                    {item.distance} km away, listed {formatDaysAgo(item.daysAgo)}
                                </Text>
                            </Stack>
                        </Stack>
                        <Text kind="reading">{item.text}</Text>
                        {item.stock > 1 && (
                            <SettingRow name="How many" note={`${item.stock} left`}>
                                <NumberField
                                    aria-label="How many"
                                    min={1}
                                    max={item.stock}
                                    value={count}
                                    onChange={setCount}
                                />
                            </SettingRow>
                        )}
                        <Stack direction="row" gap={8}>
                            <Button isWide variant="primary" onClick={() => setIsAsking(true)}>
                                Message {firstName}
                            </Button>
                            <Button
                                variant="outlined"
                                icon={<Icon name="heart" />}
                                aria-label="Save"
                                aria-pressed={isSaved}
                                tooltip={isSaved ? "Saved" : "Save"}
                                onClick={() => onSavedChange(!isSaved)}
                            />
                        </Stack>
                        <Stack direction="row" gap={12}>
                            <Avatar name={seller.name} image={seller.image} size="large" />
                            <Stack gap={0}>
                                <Stack direction="row" gap={8}>
                                    <Text kind="heading">{seller.name}</Text>
                                    {stars.length > 0 && <Rating value={average(stars)} count={stars.length} />}
                                </Stack>
                                <Text kind="note">{seller.note}</Text>
                            </Stack>
                        </Stack>
                    </Stack>
                </div>
                <Reviews name={firstName} reviews={seller.reviews} onAdd={onAddReview} />
                {children && (
                    <Section title={`More from ${firstName}`} titleKind="heading">
                        {children}
                    </Section>
                )}
            </Stack>
            <Dialog aria-label={`Message ${firstName}`} isOpen={isAsking} onClose={() => setIsAsking(false)}>
                <Stack className="form" gap={16}>
                    <Text as="h2" kind="title">
                        Message {firstName}
                    </Text>
                    <TextArea
                        key={count}
                        label={`About the ${item.photos[0].name.toLowerCase()}`}
                        rows={3}
                        defaultValue={
                            count > 1
                                ? `Hi ${firstName}, I would like ${count} of these. Are they still available?`
                                : `Hi ${firstName}, is this still available?`
                        }
                    />
                    <Notice>Meet in a public place, and look at it before you pay.</Notice>
                    <Stack direction="row" gap={8} justify="end">
                        <Button onClick={() => setIsAsking(false)}>Cancel</Button>
                        <Button variant="primary" onClick={send}>
                            Send
                        </Button>
                    </Stack>
                </Stack>
            </Dialog>
        </Page>
    );
}

function Gallery({ photos }: { photos: Listing["photos"] }) {
    const [shownId, setShownId] = useState(photos[0].id);
    const [openedId, setOpenedId] = useState<string>();
    const shown = photos.find(({ id }) => id === shownId) ?? photos[0];

    return (
        <Stack className="gallery" gap={8}>
            <button
                type="button"
                className="gallery-main"
                aria-label={`Open ${shown.name}`}
                onClick={() => setOpenedId(shown.id)}
            >
                <img src={shown.image} alt="" />
            </button>
            <Stack direction="row" gap={8}>
                {photos.map(({ id, name, image }) => (
                    <button
                        key={id}
                        type="button"
                        className="gallery-small"
                        aria-label={name}
                        aria-pressed={id === shown.id}
                        onClick={() => setShownId(id)}
                    >
                        <img src={image} alt="" />
                    </button>
                ))}
            </Stack>
            <FilePreview files={photos} openId={openedId} onOpenIdChange={setOpenedId} />
        </Stack>
    );
}
