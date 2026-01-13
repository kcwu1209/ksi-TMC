import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import '../assets/css/site.css';

const loadingSkelenton = () => {
    return (
        <div className="web-container flex flex-wrap px-8">
            <div className=' flex flex-wrap w-full'>
                <div className=' w-full mt-[15px] mb-[15px]'>
                    <Skeleton count={1} baseColor='#dedede' width={"50%"} height={"4vh"} />
                </div>
                <div className=' w-[75%] flex mb-6 flex-nowrap gap-2 '>
                    <Skeleton count={1} baseColor='#dedede' containerClassName='flex-1' height={"4vh"} className='mr-2' />
                    <Skeleton count={1} baseColor='#dedede' containerClassName='flex-1' height={"4vh"} className='mr-2' />
                    <Skeleton count={1} baseColor='#dedede' containerClassName='flex-1' height={"4vh"} className='mr-2' />
                    <Skeleton count={1} baseColor='#dedede' containerClassName='flex-1' height={"4vh"} className='mr-2' />
                    <Skeleton count={1} baseColor='#dedede' containerClassName='flex-1' height={"4vh"} className='mr-2' />
                    <Skeleton count={1} baseColor='#dedede' containerClassName='flex-1' height={"4vh"} className='mr-2' />
                </div>
                <div className=' w-full mb-3'>
                    <Skeleton count={1} baseColor='#dedede' width={"100%"} height={"4vh"} />
                </div>
                <div className=' w-full  mb-3'>
                    <Skeleton count={1} baseColor='#dedede' width={"100%"} height={"40vh"} />
                </div>
                <div className=' w-full'>
                    <Skeleton count={1} baseColor='#dedede' width={"100%"} height={"4vh"} />
                </div>

            </div>
        </div>

    );
}

export default loadingSkelenton;
