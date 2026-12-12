export default function MenuPhoto({ menu }) {
    if (menu.image_path) {
        return (
            <img
                src={`/storage/${menu.image_path}`}
                alt=""
                loading="lazy"
                className="w-full h-full object-cover"
            />
        );
    }

    return (
        <div className="w-full h-full flex items-center justify-center bg-kertas">
            <span className="font-display text-4xl font-bold text-gula" aria-hidden="true">
                {menu.name.charAt(0).toUpperCase()}
            </span>
        </div>
    );
}
