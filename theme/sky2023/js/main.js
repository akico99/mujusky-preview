function fnMove(seq){

	var offset = $(seq).offset();
	var moveTop = offset.top - 100;
	$('html, body').animate({scrollTop : (moveTop)}, 400);
}

/* 타이핑 인터렉션 */
let i = 0;
let j = 0;

const textArray = [
	"1주년주기로 장비/의류를 교체합니다",
	"매년 안전장비를 교체합니다",
],
	speed = 100,
	removeSpeed = 30,
	target = document.getElementById("typing");

function txtnum() {
	j == textArray.length - 1 ? (j = 0) : j++;
}

function type() {
	i < textArray[j].length
		? ((target.innerHTML += textArray[j].charAt(i)),
			i++,
			setTimeout(type, speed))
		: setTimeout(remove, 600);
}

function remove() {
	0 <= i
		? ((target.innerHTML = target.innerHTML.slice(0, i)),
			i--,
			setTimeout(remove, removeSpeed))
		: (type(), txtnum());
}


$(function(){
	
	$('.counter').counterUp({
		time: 100,
		delay:10
	});
	
	$('.bxslider').bxSlider({
		auto: true,
		mode: 'fade',
		controls:false,
		speed: 1500,
		pause: 2500
	});
	
	$('.mobile_slide ul').bxSlider({
		auto: true,
		pager:false
	});

		
	// 2) 장비/의류/안전장비 썸네일 슬라이더들 (section04)
    $('.myEquipSwiper').each(function () {
        var $this = $(this);
        var nextBtn = $this.find('.equip-next').get(0);
        var prevBtn = $this.find('.equip-prev').get(0);

        new Swiper(this, {
            loop: true,
            autoplay: {
                delay: 2500,
                disableOnInteraction: false
            },
            speed: 800,
            slidesPerView: 1,
            spaceBetween: 10,
            navigation: {
                nextEl: nextBtn,
                prevEl: prevBtn
            }
        });
    });
		
	
});

$(window).ready(function(){
	type();
});