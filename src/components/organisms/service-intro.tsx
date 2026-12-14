import Image from 'next/image';

export function ServiceIntro() {
  return (
    <aside className="absolute top-[47px] bottom-[47px] left-0 hidden max-h-[752px] w-[887px] flex-col gap-6 overflow-hidden rounded-3xl bg-[#f7e7db] p-8 lg:flex">
      <div className="flex w-full flex-col gap-4">
        <p className="text-xs leading-normal font-bold text-[#49382f]">SMALL PAWS. BIG LOVE.</p>
        <h2 className="text-[28px] leading-normal font-bold text-[#49382f]">
          말 못 하는 우리 아이,
          <br />
          수의사에게 물어보세요.
        </h2>
        <p className="text-[15px] leading-[22px] text-[#8d7266]">
          작은 변화부터 매일의 건강 고민까지, 수의사와 상담하세요.
          <br />
          반려생활의 궁금증을 함께 나누고 돌봄의 방향을 찾아가요.
        </p>
      </div>
      <Image
        src="/desktop/vet-consult.jpg"
        alt="수의사와 강아지, 고양이"
        width={500}
        height={342}
        draggable={false}
        className="h-[342px] max-h-[45%] min-h-0 w-[500px] rounded-2xl object-cover"
      />
      <div className="flex flex-col gap-2">
        <p className="text-[17px] leading-normal font-bold text-[#49382f]">
          작은 걱정도, 함께 돌봐요.
        </p>
        <p className="text-sm leading-normal text-[#8d7266]">
          우리 아이의 건강한 일상, 수의사와 함께.
        </p>
      </div>
    </aside>
  );
}
