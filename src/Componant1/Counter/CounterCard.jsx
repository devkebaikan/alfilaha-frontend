/* eslint-disable react/prop-types */
import AngkaAcak from "./AngkaAcak";

const CounterCard = ({
  counterIcon,
  counterNumber,
  counterDesc,
  counterSuffex,
}) => {
  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-[88px] h-[88px] sm:w-[112px] sm:h-[112px] lg:w-[128px] lg:h-[128px] rounded-full bg-white dark:bg-white/5 border border-BorderColor2-0/70 dark:border-white/10 shadow-sm">
        <img
          decoding="async"
          loading="lazy"
          src={counterIcon}
          draggable="false"
          className="max-w-[52px] sm:max-w-[68px] lg:max-w-[84px] object-contain"
        />
      </div>
      <div className="mt-3 -mb-1">
        <AngkaAcak
          teks={`${counterNumber}${counterSuffex}`}
          className="font-AlbertSans text-[30px] sm:text-[38px] lg:text-[46px] text-HeadingColor-0 font-bold"
        />
      </div>
      <p className="font-AlbertSans text-TextColor-0 text-[15px] sm:text-xl mt-1">
        {counterDesc}
      </p>
    </div>
  );
};

export default CounterCard;
