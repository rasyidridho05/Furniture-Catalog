import type { Furniture } from '../types/furniture';
import Card from '../components/Card';

interface ListProps {
    list: Furniture[];
}

const List = ({ list }: ListProps) => {
    return (
        <section>
            <div className="mb-8 flex items-center justify-between gap-4">
                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    New Collection.
                </h2>
            </div>

            {list.length === 0 ? (
                <p className="rounded-3xl bg-white py-20 text-center text-xl text-brand-gray">
                    Belum ada data furniture
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {list.map((item) => (
                        <Card key={item.id} furniture={item} />
                    ))}
                </div>
            )}
        </section>
    )
}

export default List