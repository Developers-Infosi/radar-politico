/* global WCF_ADDONS_JS */
(function ($) {
  /**
   * @param $scope The Widget wrapper element as a jQuery element
   * @param $ The jQuery alias
   */

  // Make sure you run this code under Elementor.
  $(window).on("elementor/frontend/init", function () {
    const device_width = $(window).width();
    if (typeof elementorFrontend !== "object") return;

    const elementorBreakpoints =
      elementorFrontend.config.responsive.activeBreakpoints;
    const Modules = elementorModules.frontend.handlers.Base;

    let smooth_value = 1.35;
    let on_mobile = false;
    let mobile_media = "min-width: 768px";
    let trigger_selector_store = [];

    if (null !== WCF_ADDONS_JS.smoothScroller) {
      smooth_value = WCF_ADDONS_JS.smoothScroller.smooth;
      on_mobile = "on" === WCF_ADDONS_JS.smoothScroller.mobile ? true : false;
      mobile_media = WCF_ADDONS_JS.smoothScroller?.media ?? mobile_media;
    }

    const editor_active =
      typeof elementor !== "undefined" &&
      elementorFrontend &&
      elementorFrontend.isEditMode();
    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }
    if (window.ScrollToPlugin) {
      gsap.registerPlugin(ScrollToPlugin);
    }

    if (
      (editor_active && WCF_ADDONS_JS.smoothScroller?.disableMode == "true") ||
      (WCF_ADDONS_JS.smoothScroller?.disableMode == true && editor_active)
    ) {
    } else {
      if ("function" === typeof ScrollSmoother && "object" === typeof gsap) {
        // 1. Define a global aaeinitSmoother
        window.aaeinitSmoother = function (smoothValue = 1) {
          // kill any old instance
          if (window.wcf_smoother) {
            window.wcf_smoother.kill();
          }
          if (
            WCF_ADDONS_JS?.page_smoother?.disable &&
            WCF_ADDONS_JS.page_smoother.disable == true
          ) {
            return;
          }
          // create a new one
          window.wcf_smoother = ScrollSmoother.create({
            smooth: smooth_value,
            effects: true,
            smoothTouch: 0.1,
            normalizeScroll: document.querySelector(
              ".aae--normalize-smoother, .elementor-widget-video"
            )
              ? false
              : true,
            ignoreMobileResize: false, //false
          });
        };

        let gsap_mm = gsap.matchMedia();

        if (on_mobile) {
          window.aaeinitSmoother(smooth_value); // pass a new smoothValue if you want
        } else {
          gsap_mm.add(`(${mobile_media})`, () => {
            window.aaeinitSmoother(smooth_value); // pass a new smoothValue if you want
          });
        }
      }
    }

    if ("object" === typeof gsap) {
      let gsap_mm = gsap.matchMedia();

      if ("object" === typeof ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
      }

      const Animation = Modules.extend({
        bindEvents: function bindEvents() {
          this.run();
        },
        onElementChange(propertyName, value) {},
        run: function run() {
          if ("none" === this.getElementSettings("wcf-animation")) {
            this.apply_trigger({
              trigger_type: "on_scroll",
              trigger_selector: trigger_selector_store[this.getID()],
              aae_method: "from",
              finalConfig: {},
            });
          } else {
            this.fade_animation();
            this.custom_animation();
          }
          //widget animation
          if ("widget" === this.getElementType()) {
            //text animation
            if (!this.isEdit) {
              document.fonts.ready.then(() => {
                this.text_animation();
              });
            } else {
              this.text_animation();
            }
            //image animation
            this.image_animation();
          }
          // Button Move Animation
          this.button_move_animation();
        },

        text_animation: function text_animation() {
          if (
            this.isEdit &&
            !this.getElementSettings("wcf_text_animation_editor")
          ) {
            return;
          }

          let match_media_key = "all";
          const trigger_type = this.getElementSettings("aae_text_trigger");
          const trigger_selector = this.getElementSettings(
            "aae_trigger_text_selector"
          );

          const text_wrapper = this.getElementSettings("aae_anim_txt_wrapper");
          const text_start_trigger =
          this.getElementSettings("aae_anim_txt_s_t");
          const text_end_trigger = this.getElementSettings("aae_anim_txt_e_t");
          const text_start = this.getElementSettings("aae_anim_txt_s");
          const text_start_cus = this.getElementSettings("aae_anim_txt_s_cus");
          const text_end = this.getElementSettings("aae_anim_txt_e");
          const text_end_cus = this.getElementSettings("aae_anim_txt_e_cus");
          const text_marker = this.getElementSettings("aae_anim_txt_markers");

          //if has min max key
          if (this.getElementSettings("text_animation_breakpoint")) {
            const breakpoint =
              elementorBreakpoints[
                this.getElementSettings("text_animation_breakpoint")
              ].value;

            if ("min" === this.getElementSettings("text_breakpoint_min_max")) {
              match_media_key = "min-width: " + breakpoint + "px";
            } else {
              match_media_key = "max-width: " + breakpoint + "px";
            }
          }

          //charter and word animation
          if (
            "char" === this.getElementSettings("wcf_text_animation") ||
            "word" === this.getElementSettings("wcf_text_animation")
          ) {
            const duration_value = this.getElementSettings("text_duration");
            const stagger_value = this.getElementSettings("text_stagger");
            const translateX_value =
              this.getElementSettings("text_translate_x");
            const translateY_value =
              this.getElementSettings("text_translate_y");
            const onscroll_value = this.getElementSettings("text_on_scroll");
            const data_delay = this.getElementSettings("text_delay");
            let aae_text_scrub = this.getElementSettings("spin_text_scrub");

            const length = this.findElement(
              ".elementor-widget-container"
            ).children().length;

            const element = $(
              this.findElement(".elementor-widget-container").children()[
                length - 1
              ]
            );

            if ("number" === aae_text_scrub) {
              aae_text_scrub = this.getElementSettings("wcf_pin_scrub_number");
            } else {
              aae_text_scrub = aae_text_scrub == "yes" ? true : false;
            }

            let config = {
              duration: duration_value,
              autoAlpha: 0,
              delay: data_delay,
              stagger: stagger_value,
            };

            if (translateX_value) {
              config.x = translateX_value;
            }

            if (translateY_value) {
              config.y = translateY_value;
            }

            // if (onscroll_value) {
            //   config.scrollTrigger = {
            //     trigger: element,
            //     start: "top 80%",
            //     scrub: aae_text_scrub,
            //   };
            // }

            document.fonts.ready.then(() => {
              let split_word = new SplitText(element[0], {
                type: "chars, words",
              });

              let split = split_word.chars;

              if ("word" === this.getElementSettings("wcf_text_animation")) {
                split = split_word.words;
              }

              this.apply_trigger({
                trigger_type,
                trigger_selector,
                aae_method: "from",
                finalConfig: config,
                element: split,
                isSplit: true,
                wrapper_type: text_wrapper,
                start_trigger: text_start_trigger,
                end_trigger: text_end_trigger,
                start: text_start,
                start_cus: text_start_cus,
                end: text_end,
                end_cus: text_end_cus,
                scrub: aae_text_scrub,
                markers: text_marker,
              });

              return () => {
                config = {};
                split.revert();
              };

              // if ("all" === match_media_key) {
              //   gsap.from(split, config);
              // } else {
              //   gsap_mm.add(`(${match_media_key})`, () => {
              //     gsap.from(split, config);
              //   });
              // }
            });
          }

          //text_move_animation
          if ("text_move" === this.getElementSettings("wcf_text_animation")) {
            const duration_value = this.getElementSettings("text_duration");
            const data_delay = this.getElementSettings("text_delay");
            const stagger_value = this.getElementSettings("text_stagger");
            const onscroll_value = this.getElementSettings("text_on_scroll");
            const rotation_di = this.getElementSettings("text_rotation_di");
            const rotation_value = this.getElementSettings("text_rotation");
            let aae_text_scrub = this.getElementSettings("spin_text_scrub");
            const transformOrigin = this.getElementSettings(
              "text_transform_origin"
            );
            let onScrollOptions = {};

            const length = this.findElement(
              ".elementor-widget-container"
            ).children().length;
            let element = $(
              this.findElement(".elementor-widget-container").children()[
                length - 1
              ]
            );

            if (element.hasClass("wcf--text") && element.children().length) {
              element = element.children();
            }

            if ("number" === aae_text_scrub) {
              aae_text_scrub = this.getElementSettings("wcf_pin_scrub_number");
            } else {
              aae_text_scrub = aae_text_scrub == "yes" ? true : false;
            }

            let config = {
              duration: duration_value,
              delay: data_delay,
              opacity: 0,
              force3D: true,
              transformOrigin: transformOrigin,
              stagger: stagger_value,
            };

            if ("x" === rotation_di) {
              config.rotationX = rotation_value;
            }

            if ("y" === rotation_di) {
              config.rotationY = rotation_value;
            }

            // if (onscroll_value) {
            //   onScrollOptions.scrollTrigger = {
            //     trigger: element,
            //     duration: 2,
            //     start: "top 90%",
            //     end: "bottom 60%",
            //     scrub: aae_text_scrub,
            //     toggleActions: "play none none none",
            //   };
            // }

            const split = new SplitText(element, {
              type: "lines",
            });

            gsap.set(element, {
              perspective: 400,
            });

            this.apply_trigger({
              trigger_type,
              trigger_selector,
              aae_method: "from",
              finalConfig: config,
              element: split.lines,
              isSplit: true,
              wrapper_type: text_wrapper,
              start_trigger: text_start_trigger,
              end_trigger: text_end_trigger,
              start: text_start,
              start_cus: text_start_cus,
              end: text_end,
              end_cus: text_end_cus,
              scrub: aae_text_scrub,
              markers: text_marker,
            });

            return () => {
              split.revert();
            };

            // if ("all" === match_media_key) {
            //   const tl = gsap.timeline(onScrollOptions);
            //   const itemSplitted = new SplitText(element, {
            //     type: "lines",
            //   });

            //   gsap.set(element, {
            //     perspective: 400,
            //   });

            //   itemSplitted.split({
            //     type: "lines",
            //   });

            //   tl.from(itemSplitted.lines, config);
            // } else {
            //   gsap_mm.add(`(${match_media_key})`, () => {
            //     const tl = gsap.timeline(onScrollOptions);
            //     const itemSplitted = new SplitText(element, {
            //       type: "lines",
            //     });

            //     gsap.set(element, {
            //       perspective: 400,
            //     });

            //     itemSplitted.split({
            //       type: "lines",
            //     });

            //     tl.from(itemSplitted.lines, config);

            //     return () => {
            //       // optional
            //       // custom cleanup code here (runs when it STOPS matching)
            //       itemSplitted.revert();
            //       tl.revert();
            //     };
            //   });
            // }
          }

          //text-reveal-animation
          if ("text_reveal" === this.getElementSettings("wcf_text_animation")) {
            const duration_value = this.getElementSettings("text_duration");
            const onscroll_value = this.getElementSettings("text_on_scroll");
            const stagger_value = this.getElementSettings("text_stagger");
            const data_delay = this.getElementSettings("text_delay");
            let aae_text_scrub = this.getElementSettings("spin_text_scrub");

            const length = this.findElement(
              ".elementor-widget-container"
            ).children().length;
            const element = $(
              this.findElement(".elementor-widget-container").children()[
                length - 1
              ]
            );

            if ("number" === aae_text_scrub) {
              aae_text_scrub = this.getElementSettings("wcf_pin_scrub_number");
            } else {
              aae_text_scrub = aae_text_scrub == "yes" ? true : false;
            }

            let split = new SplitText(element, {
              type: "lines,words,chars",
              linesClass: "anim-reveal-line",
            });

            const config = {
              duration: duration_value,
              delay: data_delay,
              ease: "circ.out",
              y: 80,
              stagger: stagger_value,
              opacity: 0,
            };

            // if (onscroll_value) {
            //   config.scrollTrigger = {
            //     trigger: element,
            //     start: "top 85%",
            //     scrub: aae_text_scrub,
            //   };
            // }

            this.apply_trigger({
              trigger_type,
              trigger_selector,
              aae_method: "from",
              finalConfig: config,
              element: split.chars,
              isSplit: true,
              wrapper_type: text_wrapper,
              start_trigger: text_start_trigger,
              end_trigger: text_end_trigger,
              start: text_start,
              start_cus: text_start_cus,
              end: text_end,
              end_cus: text_end_cus,
              scrub: aae_text_scrub,
              markers: text_marker,
            });

            return () => {
              split.revert();
            };
          }

          // Text Invert With Scroll
          if ("text_invert" === this.getElementSettings("wcf_text_animation")) {
            const RGBToHSL = (r, g, b) => {
              r /= 255;
              g /= 255;
              b /= 255;
              const l = Math.max(r, g, b);
              const s = l - Math.min(r, g, b);
              const h = s
                ? l === r
                  ? (g - b) / s
                  : l === g
                  ? 2 + (b - r) / s
                  : 4 + (r - g) / s
                : 0;
              return [
                60 * h < 0 ? 60 * h + 360 : 60 * h,
                100 *
                  (s
                    ? l <= 0.5
                      ? s / (2 * l - s)
                      : s / (2 - (2 * l - s))
                    : 0),
                (100 * (2 * l - s)) / 2,
              ];
            };

            const length = this.findElement(
              ".elementor-widget-container"
            ).children().length;
            const element = $(
              this.findElement(".elementor-widget-container").children()[
                length - 1
              ]
            );
            let color = element.css("color");

            color = color.toString();
            color = color.match(/(\d+)/g);
            color = RGBToHSL(color[0], color[1], color[2]);
            color = `${color[0].toFixed(1)}, ${color[1].toFixed(
              1
            )}%, ${color[2].toFixed(1)}%`;
            element.css("--text-color", color);

            if ("all" === match_media_key) {
              const split = new SplitText(element, {
                type: "lines",
                linesClass: "invert-line",
              });
              split.lines.forEach((target) => {
                gsap.to(target, {
                  backgroundPositionX: 0,
                  ease: "none",
                  scrollTrigger: {
                    trigger: target,
                    scrub: 1,
                    start: "top 85%",
                    end: "bottom center",
                  },
                });
              });
            } else {
              gsap_mm.add(`(${match_media_key})`, () => {
                const split = new SplitText(element, {
                  type: "lines",
                  linesClass: "invert-line",
                });

                split.lines.forEach((target) => {
                  gsap.to(target, {
                    backgroundPositionX: 0,
                    ease: "none",
                    scrollTrigger: {
                      trigger: target,
                      scrub: 1,
                      start: "top 85%",
                      end: "bottom center",
                    },
                  });
                });

                return () => {
                  // optional
                  // custom cleanup code here (runs when it STOPS matching)
                  split.revert();
                };
              });
            }
          }

          // Spin Text

          if ("text_spin" === this.getElementSettings("wcf_text_animation")) {
            const container = this.findElement(".elementor-widget-container");
            const lastEl = container.children().last();
            const clone = lastEl[0].cloneNode(true);

            $(clone).addClass("duplicate-text");
            lastEl.css({ perspective: "600px", "white-space": "nowrap" });
            $(clone).css({ perspective: "600px", "white-space": "nowrap" });

            lastEl.after(clone);
            gsap.set(clone, { yPercent: -100 });

            const originalSplit = new SplitText(lastEl[0], { type: "chars" });
            const cloneSplit = new SplitText(clone, { type: "chars" });

            gsap.set(cloneSplit.chars, { opacity: 0 });

            const delay = this.getElementSettings("text_delay") || 0;
            const duration = 0.4;
            const stagger = { each: 0.03, ease: "power1", from: "start" };
            const height = lastEl[0].offsetHeight;
            const origin = `50% 50% -${height / 2}`;

            const createTimeline = () => {
              const tl = gsap.timeline();
              tl.set(cloneSplit.chars, {
                rotationX: -90,
                transformOrigin: origin,
              });

              tl.to(
                originalSplit.chars,
                {
                  delay,
                  duration,
                  rotationX: 90,
                  transformOrigin: origin,
                  opacity: 0,
                  stagger,
                  ease: "power2.in",
                },
                0
              );

              tl.to(
                cloneSplit.chars,
                {
                  duration: 0.001,
                  delay,
                  opacity: 1,
                  stagger,
                },
                0.001
              );

              tl.to(
                cloneSplit.chars,
                {
                  duration,
                  delay,
                  rotationX: 0,
                  stagger,
                },
                0
              );

              return tl;
            };

            const runAnimation = () => {
              if (match_media_key === "all") {
                createTimeline();
              } else {
                const gsap_mm = gsap.matchMedia();
                gsap_mm.add(`(${match_media_key})`, createTimeline);
              }
            };

            const debounce = (func, wait = 300) => {
              let timeout;
              return function (...args) {
                clearTimeout(timeout);
                timeout = setTimeout(() => func.apply(this, args), wait);
              };
            };

            if (
              (trigger_type === "click" || trigger_type === "mouseover") &&
              trigger_selector &&
              document.querySelector(trigger_selector)
            ) {
              const target = document.querySelector(trigger_selector);
              const newTarget = target.cloneNode(true);
              target.parentNode.replaceChild(newTarget, target);

              const debouncedAnimation = debounce(runAnimation, 300);
              newTarget.addEventListener(trigger_type, debouncedAnimation);
            } else if (
              trigger_type === "on_scroll" ||
              trigger_type === "play_with_scroll"
            ) {
              const tl = createTimeline();
              ScrollTrigger.create({
                animation: tl,
                trigger: container[0],
                start: this.getElementSettings("spin_text_start") || "top 85%",
                end: this.getElementSettings("spin_text_end") || "top 30%",
                scrub: trigger_type === "play_with_scroll",
                toggleActions:
                  this.getElementSettings("spin_text_toggle_action") ||
                  "play none none none",
                invalidateOnRefresh: true,
              });
            } else {
              // "on_load" or no trigger_type provided
              runAnimation();
            }

            return () => {
              originalSplit.revert();
              cloneSplit.revert();
            };
          }

          // Text Scale Animation
          if ("text_scale" === this.getElementSettings("wcf_text_animation")) {
            const data_delay = this.getElementSettings("text_delay");
            const duration_value = this.getElementSettings("text_duration");
            const onscroll_value = this.getElementSettings("text_on_scroll");
            const stagger_value = this.getElementSettings("text_stagger");
            const text_scale_num = this.getElementSettings("text_scale_num");
            let wcf_pin_scrub = this.getElementSettings("spin_text_scrub");
            let scale_text_ease = this.getElementSettings("scale_text_ease");
            const text_scale_break =
              this.getElementSettings("text_scale_break");
            const container = this.findElement(".elementor-widget-container");
            const lastElement = container
              .find(":not(span.highlight)")
              .last()[0];

            if ("number" === wcf_pin_scrub) {
              wcf_pin_scrub = this.getElementSettings("wcf_pin_scrub_number");
            } else {
              wcf_pin_scrub = wcf_pin_scrub == "yes" ? true : false;
            }

            // Split the last element
            const split = new SplitText(lastElement, {
              type: "lines words chars",
              linesClass: "text-scale-anim",
            });

            // Now get the words to animate
            const text_scale_anim = split[text_scale_break];
            if (!text_scale_anim.length) {
              return;
            }
            const scale_config = {
              duration: duration_value,
              autoAlpha: 0,
              scale: text_scale_num,
              stagger: stagger_value,
              transformOrigin: "50% 0%",
              ease: scale_text_ease,
              delay: data_delay,
            };

            // if (onscroll_value) {
            //   scale_config.scrollTrigger = {
            //     trigger: lastElement,
            //     start: "top 85%",
            //     scrub: wcf_pin_scrub,
            //   };
            // }

            this.apply_trigger({
              trigger_type,
              trigger_selector,
              aae_method: "from",
              finalConfig: scale_config,
              element: text_scale_anim,
              isSplit: true,
              wrapper_type: text_wrapper,
              start_trigger: text_start_trigger,
              end_trigger: text_end_trigger,
              start: text_start,
              start_cus: text_start_cus,
              end: text_end,
              end_cus: text_end_cus,
              scrub: wcf_pin_scrub,
              markers: text_marker,
            });

            return () => {
              split.revert();
            };
          }
        },

        image_animation: function image_animation() {
          if (
            this.isEdit &&
            !this.getElementSettings("wcf_img_animation_editor")
          ) {
            return;
          }

          if ("reveal" === this.getElementSettings("wcf-image-animation")) {
            let wrap = this.findElement("img").parent();
            const element = this.$element;
            this.findElement("img").parent().parent().css("overflow", "hidden");
            wrap.css({
              overflow: "hidden",
              display: "block",
              visibility: "hidden",
              transition: "none",
            });

            let start = this.getElementSettings("wcf-animation-start");
            if ("custom" === this.getElementSettings("wcf-animation-start")) {
              start = this.getElementSettings("wcf_animation_custom_start");
            }

            let start_from = this.getElementSettings("aae_a_start_from");
            let ease = this.getElementSettings("image-ease");
            let image_hover_effect = false;
            let image_hover_class = [
              "effect-zoom-in",
              "effect-zoom-out",
              "left-move",
              "right-move",
            ];
            let image_hover_effect_class = "";
            $.each(image_hover_class, function (index, value) {
              if (element.hasClass(`wcf--image-${value}`)) {
                image_hover_effect = true;
                image_hover_effect_class = `wcf--image-${value}`;
                element.removeClass(image_hover_effect_class);
              }
            });

            wrap.each(function () {
              let image = $(this).find("img");
              let tl = gsap.timeline({
                scrollTrigger: {
                  trigger: $(this),
                  start: start,
                },
              });

              let contentAnim = { ease: ease, onComplete };
              let imageAnim = { scale: 1.3, delay: -1.5, ease: ease };

              switch (start_from) {
                case "left":
                  contentAnim.xPercent = 100;
                  imageAnim.xPercent = -100;
                  break;
                case "right":
                  contentAnim.xPercent = -100;
                  imageAnim.xPercent = 100;
                  break;
                case "top":
                  contentAnim.yPercent = 100;
                  imageAnim.yPercent = -100;
                  break;
                case "bottom":
                  contentAnim.yPercent = -100;
                  imageAnim.yPercent = 100;
                  break;
              }

              function onComplete() {
                if (image_hover_effect) {
                  element.addClass(image_hover_effect_class);
                  image_hover_effect = false;
                }
              }

              tl.set($(this), { autoAlpha: 1 });
              tl.from($(this), 1.5, contentAnim);
              tl.from(image, 1.5, imageAnim);

              // tl.set($(this), { autoAlpha: 1 });
              // tl.from($(this), 1.5, {
              //   xPercent: 100,
              //   ease: ease,
              //   onComplete: function () {
              //     if (image_hover_effect) {
              //       element.addClass(image_hover_effect_class);
              //       image_hover_effect = false;
              //     }
              //   },
              // });
              // tl.from(image, 1.5, {
              //   xPercent: -100,
              //   scale: 1.3,
              //   delay: -1.5,
              //   ease: ease,
              // });
            });
          }

          if ("scale" === this.getElementSettings("wcf-image-animation")) {
            let image = this.findElement("img");

            let start = this.getElementSettings("wcf-animation-start");

            if ("custom" === this.getElementSettings("wcf-animation-start")) {
              start = this.getElementSettings("wcf_animation_custom_start");
            }

            gsap.set(image, {
              scale: this.getElementSettings("wcf-scale-start"),
            });

            gsap.to(image, {
              scrollTrigger: {
                trigger: this.$element,
                start: start,
                scrub: true,
              },
              scale: this.getElementSettings("wcf-scale-end"),
              ease: this.getElementSettings("image-ease"),
            });

            image.parent().css("overflow", "hidden");
          }

          if ("stretch" === this.getElementSettings("wcf-image-animation")) {
            let image = this.findElement("img");
            let wrap = this.findElement("img").parent();
            wrap.css("padding-bottom", "395px");

            let imageStretch = gsap.timeline({
              scrollTrigger: {
                trigger: wrap,
                start: "top top",
                pin: true,
                scrub: 1,
                pinSpacing: false,
                end: "bottom bottom+=100",
              },
            });
            imageStretch.to(image, {
              width: "100%",
              borderRadius: "0px",
            });

            wrap.css("transition", "none");
          }
        },

       fade_animation: function fade_animation() {
          if ("none" === this.getElementSettings("wcf-animation")) {
            return;
          }

          if (
            this.isEdit &&
            !this.getElementSettings("wcf_enable_animation_editor")
          ) {
            return;
          }

          const fade_direction = this.getElementSettings("fade-from");
          const trigger_type = this.getElementSettings("aae_trigger") || "on_scroll";
          const duration_value = this.getElementSettings("data-duration");
          const fade_offset = this.getElementSettings("fade-offset");
          const delay_value = this.getElementSettings("delay");
          const ease_value = this.getElementSettings("ease");
          let match_media_key = "all";

          this.$element.css("transition", "none");

          //if has min max key
          if (this.getElementSettings("fade_animation_breakpoint")) {
            const breakpoint =
              elementorBreakpoints[
                this.getElementSettings("fade_animation_breakpoint")
              ].value;

            if ("min" === this.getElementSettings("fade_breakpoint_min_max")) {
              match_media_key = "min-width: " + breakpoint + "px";
            } else {
              match_media_key = "max-width: " + breakpoint + "px";
            }
          }

          let config = {
            opacity: 0,
            ease: ease_value,
            duration: duration_value,
            delay: delay_value,
          };

          if ("fade" === this.getElementSettings("wcf-animation")) {
            if ("top" === fade_direction) {
              config.y = -fade_offset;
            }

            if ("bottom" === fade_direction) {
              config.y = fade_offset;
            }

            if ("left" === fade_direction) {
              config.x = -fade_offset;
            }

            if ("right" === fade_direction) {
              config.x = fade_offset;
            }

            if ("scale" === fade_direction) {
              config.scale = this.getElementSettings("wcf-a-scale");
            }
          }

          if ("move" === this.getElementSettings("wcf-animation")) {
            const rotation_di = this.getElementSettings("wcf_a_rotation_di");
            const transformOrigin = this.getElementSettings(
              "wcf_a_transform_origin"
            );
            const rotation = this.getElementSettings("wcf_a_rotation");
            config.force3D = true;
            config.transformOrigin = transformOrigin;

            if ("x" === rotation_di) {
              config.rotationX = rotation;
            }

            if ("y" === rotation_di) {
              config.rotationY = rotation;
            }

            gsap.set(this.$element.parent(), {
              perspective: 400,
            });
          }
          console.log('Trigger type', trigger_type);
          if (trigger_type) {
            config.scrollTrigger = {
              trigger: this.$element,
              start: "top 85%",
            };
          }
         
          if ("all" === match_media_key) {
            gsap.from(this.$element, config);
          } else {
            gsap_mm.add(`(${match_media_key})`, () => {
              gsap.from(this.$element, config);

              return () => {
                // optional
                // custom cleanup code here (runs when it STOPS matching)
              };
            });
          }
        },

        // fade_animation: function fade_animation() {
        //   if (
        //     this.isEdit &&
        //     !this.getElementSettings("wcf_enable_animation_editor")
        //   ) {
        //     return;
        //   }

        //   const fade_direction = this.getElementSettings("fade-from");
        //   const trigger_type =
        //     this.getElementSettings("aae_trigger") || "on_scroll";
        //   const trigger_selector = this.getElementSettings(
        //     "aae_trigger_selector"
        //   );

        //   if (trigger_selector) {
        //     trigger_selector_store[this.getID()] = trigger_selector;
        //   }

        //   const wrapper       = this.getElementSettings("aae_anim_wrapper");
        //   const start_trigger = this.getElementSettings("aae_anim_s_t");
        //   const end_trigger   = this.getElementSettings("aae_anim_e_t");
        //   const start         = this.getElementSettings("aae_anim_s");
        //   const start_cus     = this.getElementSettings("aae_anim_s_cus");
        //   const end           = this.getElementSettings("aae_anim_e");
        //   const end_cus       = this.getElementSettings("aae_anim_e_cus");
        //   const markers       = this.getElementSettings("aae_anim_markers");

        //   const aae_method     = this.getElementSettings("aae_method") || "from";
        //   const duration_value = this.getElementSettings("data-duration");
        //   const fade_offset    = this.getElementSettings("fade-offset");
        //   const delay_value    = this.getElementSettings("delay");
        //   const ease_value     = this.getElementSettings("ease");

        //   let config = {
        //     opacity: 0,
        //     ease: ease_value,
        //     duration: duration_value,
        //   //  duration: 0.1,
        //     delay: delay_value,
        //    // delay: 0.1,
        //   };

        //   this.$element.css("transition", "none");
        //   //if has min max key

        //   if ("fade" === this.getElementSettings("wcf-animation")) {
        //     if ("top" === fade_direction) {
        //       config.y = -fade_offset;
        //     }

        //     if ("bottom" === fade_direction) {
        //       config.y = fade_offset;
        //     }

        //     if ("left" === fade_direction) {
        //       config.x = -fade_offset;
        //     }

        //     if ("right" === fade_direction) {
        //       config.x = fade_offset;
        //     }

        //     if ("scale" === fade_direction) {
        //       config.scale = this.getElementSettings("wcf-a-scale");
        //     }
        //   }
        //   // 3D Move Animation
        //   if ("move" === this.getElementSettings("wcf-animation")) {
        //     const rotation_di = this.getElementSettings("wcf_a_rotation_di");
        //     const transformOrigin = this.getElementSettings(
        //       "wcf_a_transform_origin"
        //     );
        //     const rotation = this.getElementSettings("wcf_a_rotation");
        //     config.force3D = true;
        //     config.transformOrigin = transformOrigin;

        //     if ("x" === rotation_di) {
        //       config.rotationX = rotation;
        //     }

        //     if ("y" === rotation_di) {
        //       config.rotationY = rotation;
        //     }

        //     gsap.set(this.$element.parent(), {
        //       perspective: 400,
        //     });
        //   }

        //   this.apply_trigger({
        //     trigger_type,
        //     trigger_selector,
        //     aae_method,
        //     finalConfig: config,
        //     wrapper_type: wrapper,
        //     start_trigger,
        //     end_trigger,
        //     start,
        //     start_cus,
        //     end,
        //     end_cus,
        //     markers,
        //   });
        // },

        custom_animation: function custom_animation() {
          if (
            this.isEdit &&
            "none" == this.getElementSettings("wcf-animation")
          ) {
            gsap.killTweensOf(this.$element); // Kills all animations affecting .box
            gsap.set(this.$element, { clearProps: "all" }); // reset inline styles
            if (document.querySelector(trigger_selector)) {
              const oldElement = document.querySelector(trigger_selector);
              const newElement = oldElement.cloneNode(true);
              oldElement.parentNode.replaceChild(newElement, oldElement);
            }
          }

          if ("custom" !== this.getElementSettings("wcf-animation")) {
            return;
          }

          if (
            this.isEdit &&
            !this.getElementSettings("wcf_enable_animation_editor")
          ) {
            return;
          }

          const ease_value = this.getElementSettings("ease");
          const trigger_type = this.getElementSettings("aae_trigger");
          const trigger_selector = this.getElementSettings(
            "aae_trigger_selector"
          );
          if (trigger_selector) {
            trigger_selector_store[this.getID()] = trigger_selector;
          }

          const wrapper = this.getElementSettings("aae_anim_wrapper");
          const start_trigger = this.getElementSettings("aae_anim_s_t");
          const end_trigger = this.getElementSettings("aae_anim_e_t");
          const start = this.getElementSettings("aae_anim_s");
          const start_cus = this.getElementSettings("aae_anim_s_cus");
          const end = this.getElementSettings("aae_anim_e");
          const end_cus = this.getElementSettings("aae_anim_e_cus");
          const markers = this.getElementSettings("aae_anim_markers");

          const aae_method = this.getElementSettings("aae_method") || "from";
          const custom_props = this.getElementSettings("aae_ani_custom_props");

          let config = {
            ease: ease_value,
          };

          this.$element.css("transition", "none");

          const refineprops = custom_props.reduce(
            (out, { property, value }) => ({
              ...out,
              [property]: this.perse_value(value),
            }),
            {}
          );
          const finalConfig = { ...refineprops, ...config };

          this.apply_trigger({
            trigger_type,
            trigger_selector,
            aae_method,
            finalConfig,
            wrapper_type: wrapper,
            start_trigger,
            end_trigger,
            start,
            start_cus,
            end,
            end_cus,
            markers,
          });
        },

        generate_animation: function generate_animation({
          aae_method,
          finalConfig,
          isKillAnim = true,
          element,
          isSplit,
        }) {
          const target = element || this.$element;
          let tween = null;

          const getMatchMediaKey = () => {
            const bpKey = this.getElementSettings("fade_animation_breakpoint");
            const minOrMax = this.getElementSettings("fade_breakpoint_min_max");

            if (!bpKey || !elementorBreakpoints[bpKey]) return "all";

            const breakpoint = elementorBreakpoints[bpKey].value;
            return `${
              minOrMax === "min" ? "min" : "max"
            }-width: ${breakpoint}px`;
          };

          const runTween = () => {
            tween = gsap[aae_method](target, {
              ...finalConfig,
              onComplete: () => {
                if (!isKillAnim) return;
                tween.kill();
                if (!isSplit) {
                  gsap.set(target, { clearProps: "all" });
                }
                tween = null;
              },
            });
          };

          const match_media_key = getMatchMediaKey();

          if (match_media_key === "all") {
            runTween();
          } else {
            const gsap_mm = gsap.matchMedia();
            gsap_mm.add(`(${match_media_key})`, runTween);
          }
        },

        apply_trigger: function apply_trigger({
          trigger_type,
          trigger_selector,
          aae_method,
          finalConfig,
          element,
          isSplit = false,
          wrapper_type,
          start_trigger,
          end_trigger,
          start,
          start_cus,
          end,
          end_cus,
          scrub,
          markers,
        }) {
          const target = element || this.$element;
          gsap.killTweensOf(target);
          if (!isSplit) gsap.set(target, { clearProps: "all" });

          const debounce = (func, wait = 300) => {
            let timeout;
            return function (...args) {
              clearTimeout(timeout);
              timeout = setTimeout(() => func.apply(this, args), wait);
            };
          };

          const runAnimation = () => {
            if (
              trigger_type === "on_scroll" ||
              trigger_type === "play_with_scroll"
            ) {
              const scrollTriggerConfig = {
                trigger: target,
                start: "top 85%",
                scrub: trigger_type === "play_with_scroll",
              };

              if (wrapper_type === "custom") {
                if (start_trigger) scrollTriggerConfig.trigger = start_trigger;
                if (end_trigger) scrollTriggerConfig.endTrigger = end_trigger;
                if (markers) scrollTriggerConfig.markers = markers;
                if (scrub) scrollTriggerConfig.scrub = scrub;
                if (start) {
                  if (start === "custom") {
                    scrollTriggerConfig.start = start_cus;
                  } else {
                    scrollTriggerConfig.start = start;
                  }
                }
                if (end) {
                  if (end === "custom") {
                    scrollTriggerConfig.end = end_cus;
                  } else {
                    scrollTriggerConfig.end = end;
                  }
                }
              }

              let section = this.$element;

              // Convert to DOM element if it's a selector string
              if (typeof section === "string") {
                section = document.querySelector(section);
              }

              if (section?.length) {
                const dataId = section[0].getAttribute("data-id");
                if (dataId) scrollTriggerConfig.id = dataId;
              } else {
                const dataId = section.getAttribute("data-id");
                if (dataId) scrollTriggerConfig.id = dataId;
              }

              const existing = ScrollTrigger.getById(scrollTriggerConfig.id);
              if (existing) existing.kill();

              finalConfig = {
                ...finalConfig,
                scrollTrigger: scrollTriggerConfig,
              };
            }

            this.generate_animation({
              aae_method,
              finalConfig,
              isKillAnim:
                trigger_type !== "play_with_scroll" &&
                trigger_type !== "on_scroll",
              // isKillAnim: trigger_type !== "play_with_scroll",
              element,
              isSplit,
            });
          };

          // Check if it's a hover or click trigger
          if (
            (trigger_type === "mouseover" || trigger_type === "click") &&
            trigger_selector &&
            document.querySelector(trigger_selector)
          ) {
            const oldEl = document.querySelector(trigger_selector);
            const newEl = oldEl.cloneNode(true);
            oldEl.parentNode.replaceChild(newEl, oldEl);

            const debouncedHandler = debounce(runAnimation, 300);
            newEl.addEventListener(trigger_type, debouncedHandler);
          } else {
            runAnimation();
          }
        },

        perse_value: function parse_value(value) {
          if (typeof value !== "string") return value;

          const lower = value.toLowerCase().trim();

          // Boolean detection
          if (lower === "true") return true;
          if (lower === "false") return false;

          // Pure number (integer or float)
          if (/^-?\d+(\.\d+)?$/.test(value)) {
            return parseFloat(value);
          }

          // All other values: return as string
          return value;
        },

        button_move_animation: function button_move_animation() {
          const btnWrap = this.findElement(".btn-wrapper");
          const btnCircle = this.findElement(".btn-item");
          if (btnWrap.length) {
            btnWrap.mousemove(function (e) {
              callParallax(e);
            });

            function callParallax(e) {
              parallaxIt(e, btnCircle, 80);
            }

            function parallaxIt(e, target, movement) {
              const relX = e.pageX - btnWrap.offset().left;
              const relY = e.pageY - btnWrap.offset().top;
              gsap.to(target, 0.5, {
                x: ((relX - btnWrap.width() / 2) / btnWrap.width()) * movement,
                y:
                  ((relY - btnWrap.height() / 2) / btnWrap.height()) * movement,
                ease: Power2.easeOut,
              });
            }

            btnWrap.mouseleave(function (e) {
              gsap.to(btnCircle, 0.5, {
                x: 0,
                y: 0,
                ease: Power2.easeOut,
              });
            });
          }

          // Button Hover Animation
          const btn_hover_all = this.findElement(".btn-hover-bgchange");
          if (btn_hover_all.length) {
            const newSpan = document.createElement("span");
            btn_hover_all.append(newSpan);
            btn_hover_all.on("mouseenter", function (e) {
              var x = e.pageX - $(this).offset().left;
              var y = e.pageY - $(this).offset().top;

              $(this).find("span").css({
                top: y,
                left: x,
              });
            });
            btn_hover_all.on("mouseout", function (e) {
              var x = e.pageX - $(this).offset().left;
              var y = e.pageY - $(this).offset().top;
              $(this).find("span").css({
                top: y,
                left: x,
              });
            });
          }
        },
      });

      elementorFrontend.hooks.addAction(
        "frontend/element_ready/widget",
        function ($scope) {
          elementorFrontend.elementsHandler.addHandler(Animation, {
            $element: $scope,
          });
        }
      );

      elementorFrontend.hooks.addAction(
        "frontend/element_ready/container",
        function ($scope) {
          elementorFrontend.elementsHandler.addHandler(Animation, {
            $element: $scope,
          });
        }
      );

      // Pin Element
      const PingArea = Modules.extend({
        bindEvents: function bindEvents() {
          if (this.isEdit) {
            return;
          }

          if ("yes" !== this.getElementSettings("wcf_enable_pin_area")) {
            return;
          }
          if (this.getElementSettings("wcf_pin_breakpoint")) {
            let preset_media = null;
            if(this.getElementSettings("wcf_pin_min_media")){
              preset_media =  this.getElementSettings("wcf_pin_min_media");     
            }else{
              preset_media = elementorBreakpoints[
                this.getElementSettings("wcf_pin_breakpoint")
              ]?.value;
            } 
            
            if (
              device_width >
              preset_media
            ) {
                        
              gsap_mm.add(`(min-width: ${preset_media}px)`, () => {
                this.run();  
              });
            }
          } else {
            this.run();
          }
         
        },

        run: function run() {
          let pin_area = this.$element;
          let pin_area_start = this.getElementSettings("wcf_pin_area_start");
          let pin_area_end = this.getElementSettings("wcf_pin_area_end");
          let end_trigger = this.getElementSettings("wcf_pin_end_trigger");
          let pin_status = this.getElementSettings("wcf_pin_status");
          let wcf_pin_spacing = this.getElementSettings("wcf_pin_spacing");
          let wcf_pin_type = this.getElementSettings("wcf_pin_type");
          let wcf_pin_scrub = this.getElementSettings("wcf_pin_scrub");
          let wcf_pin_markers = this.getElementSettings("wcf_pin_markers");

          if ("number" === wcf_pin_scrub) {
            wcf_pin_scrub = this.getElementSettings("wcf_pin_scrub_number");
          } else {
            wcf_pin_scrub = wcf_pin_scrub == "true" ? true : false;
          }

          if ("custom" === wcf_pin_spacing) {
            wcf_pin_spacing = this.getElementSettings("wcf_pin_spacing_custom");
          } else {
            wcf_pin_spacing = wcf_pin_spacing == "true" ? true : false;
          }

          if ("custom" === pin_status) {
            pin_status = this.getElementSettings("wcf_pin_custom");
          } else {
            pin_status = pin_status == "true" ? true : false;
          }

          if ("custom" === pin_area_start) {
            pin_area_start = this.getElementSettings(
              "wcf_pin_area_start_custom"
            );
          }

          if ("custom" === pin_area_end) {
            pin_area_end = this.getElementSettings("wcf_pin_area_end_custom");
          }

          if (this.getElementSettings("wcf_custom_pin_area")) {
            pin_area = this.getElementSettings("wcf_custom_pin_area");
          }
          let tempConfig = {
            
              trigger: pin_area,
              endTrigger: end_trigger,
              pin: pin_status,
              pinSpacing: wcf_pin_spacing,
              pinType: wcf_pin_type,
              start: pin_area_start,
              end: pin_area_end,
              scrub: wcf_pin_scrub,
              delay: 0.5,
              markers: wcf_pin_markers == "true" ? true : false,            
          };
         
          let pinInstance = null;
        
            pinInstance = ScrollTrigger.create(tempConfig);

          this.$element.css("transition", "none");
              let deviceSize = elementorBreakpoints[
                this.getElementSettings("wcf_pin_breakpoint")
              ]?.value
          //  window.addEventListener("resize", function(){
              
          //      if (window.innerWidth < deviceSize) {
          //       if (pinInstance) {
          //         pinInstance.kill(); // remove pin if exists
          //         pinInstance = null;
          //         ScrollTrigger.refresh();
          //         console.log(tempConfig);
          //       }
          //     } else {
          //       if (!pinInstance) {
          //         pinInstance = ScrollTrigger.create(tempConfig);
          //         ScrollTrigger.refresh();
          //       }
          //     }
          //  });

        },
      });

      elementorFrontend.hooks.addAction(
        "frontend/element_ready/container",
        function ($scope) {
          elementorFrontend.elementsHandler.addHandler(PingArea, {
            $element: $scope,
          });
        }
      );
    }
    
    const wcf_popup = Modules.extend({
      bindEvents: function bindEvents() {
        this.run();
      },

      run: function run() {
        if (this.getElementSettings("wcf_enable_popup")) {
          const container = this.$element[0].closest("[data-elementor-id]");
          const container_id = container.getAttribute("data-elementor-id");
          const loginUser = this.getElementSettings("wcf_enable_login_user");
          const after_xtime =
            this.getElementSettings("wcf_load_after_xtime") || 0;
          const up_to_xtime =
            this.getElementSettings("wcf_show_up_to_xtime") || -1;
          const _x_pageviews =
            this.getElementSettings("wcf_load_after_x_pageviews") || 0;
          const x_devices = this.getElementSettings("wcf_show_x_devices") || [];
          const session_key = "aae_addon_popup_" + this.getID();
          const session_page_key = "aae_addon_page_" + this.getID();
          const limitcross = parseInt(localStorage.getItem(session_key)) || 1;

          //open the popup
          if (this.getElementSettings("popup_condition") === "pageloaded") {
            let checkCon = () => {
              if (
                this.isEdit &&
                this.getElementSettings("wcf_enable_popup_editor") != "yes"
              ) {
                return;
              }

              if (up_to_xtime > 0) {
                if (up_to_xtime == limitcross) {
                  return;
                }
              }

              if (Boolean(WCF_ADDONS_JS?.isLoggedIn)) {
                if (loginUser === "yes") {
                  return true;
                } else {
                  return false;
                }
              }

              if (x_devices.length) {
                const currentDevice =
                  window.elementorFrontend.getCurrentDeviceMode();
                if (!x_devices.includes(currentDevice)) {
                  return;
                }
              }

              if (_x_pageviews) {
                const pageviewcross =
                  parseInt(localStorage.getItem(session_page_key)) || 0;
                localStorage.setItem(session_page_key, pageviewcross + 1);
                if (_x_pageviews > pageviewcross) {
                  return;
                }
              }
              localStorage.setItem(session_key, limitcross + 1);
              return true;
            };

            if (checkCon()) {
              setTimeout(() => {
                this.ajax_call(container_id);
              }, after_xtime);
            }
          } else {
            this.$element.on("click", (e) => {
              e.preventDefault();
              if (
                this.isEdit &&
                !this.getElementSettings("wcf_enable_popup_editor")
              ) {
                return;
              }
              this.ajax_call(container_id);
            });
          }
        }
      },

      ajax_call: function ajax_call(container_id) {
        let VideoAnimation = null;

        $.ajax({
          url: WCF_ADDONS_JS.ajaxUrl,
          data: {
            action: "wcf_load_popup_content",
            element_id: this.getID(),
            post_id: container_id || WCF_ADDONS_JS.post_id,
            nonce: WCF_ADDONS_JS._wpnonce,
          },
          dataType: "json",
          type: "POST",
          success: function (data) {
            if (
              !$("#wcf-aae-global--popup-js").find(
                ".aae-popup-content-container"
              ).length
            ) {
              $(`body > #wcf-aae-global--popup-js`)
                .find(".aae-popup-content-container")
                .html(`<div class="aae-popup-content"></div>`);
            }
            $("#wcf-aae-global--popup-js")
              .find(".aae-popup-content-container")
              .html(`${data.html}`);
            window.VideoAnimation = gsap
              .timeline({ defaults: { ease: "power2.inOut" } })
              .to(`#wcf-aae-global--popup-js`, {
                scaleY: 0.01,
                x: 1,
                opacity: 1,
                visibility: "visible",
                duration: 0.4,
              })
              .to(`#wcf-aae-global--popup-js`, {
                scaleY: 1,
                duration: 0.6,
              })
              .to(
                `#wcf-aae-global--popup-js .wcf--popup-video`,
                {
                  scaleY: 1,
                  opacity: 1,
                  visibility: "visible",
                  duration: 0.6,
                },
                "-=0.4"
              );
          },
        });

        $(document).on(
          "click",
          `#wcf-aae-global--popup-js .wcf--popup-close`,
          function () {
            if (VideoAnimation) {
              VideoAnimation.timeScale(1.6).reverse();
            }
            VideoAnimation = null;
          }
        );
      },
    });

    elementorFrontend.hooks.addAction(
      "frontend/element_ready/container",
      function ($scope) {
        elementorFrontend.elementsHandler.addHandler(wcf_popup, {
          $element: $scope,
        });
      }
    );

    const video_mask = function ($scope) {
      $(".video--btn", $scope).on("click", function () {
        $scope.toggleClass("mask-open");
        $(".open-title", $scope).toggle();
        $(".close-title", $scope).toggle();
        const widget_id = $scope.data("id");

        $scope
          .closest(".wcf-video-mask-content")
          .toggleClass(`wcf-video-mask-content-${widget_id}`);

        $("video", $scope).each(function () {
          if (this.autoplay) {
            return;
          }

          if (this.paused) {
            this.play();
          } else {
            this.pause();
          }
        });
      });
    };

    elementorFrontend.hooks.addAction(
      `frontend/element_ready/wcf--video-mask.default`,
      video_mask
    );

    const video_popup = function ($currentEle) {
      let popup_content = $(`.wcf--popup-video-wrapper`).first();
      if (!popup_content.parent().is("body")) {
        if (!$("body > .wcf--popup-video-wrapper").length) {
          popup_content.appendTo("body");
        }
      }
      $currentEle.find(".wcf--popup-video-wrapper").remove();

      const open_popup = $currentEle.find(".wcf-popup-btn");
      // Open popup animation
      open_popup.off("click").on("click", function () {
        const $url = $(this).attr("data-src");
        $(`.wcf--popup-video-wrapper`)
          .find(".aae-popup-content-container")
          .html("");

        if (!popup_content.find("iframe").length) {
          $(`body > .wcf--popup-video-wrapper`)
            .find(".aae-popup-content-container")
            .html(`<iframe src="${$url}" ></iframe>`);
        }
        window.VideoAnimation = gsap
          .timeline({ defaults: { ease: "power2.inOut" } })
          .to(`.wcf--popup-video-wrapper`, {
            scaleY: 0.01,
            x: 1,
            opacity: 1,
            visibility: "visible",
            duration: 0.4,
          })
          .to(`.wcf--popup-video-wrapper`, {
            scaleY: 1,
            duration: 0.6,
          })
          .to(
            `.wcf--popup-video-wrapper .wcf--popup-video`,
            {
              scaleY: 1,
              opacity: 1,
              visibility: "visible",
              duration: 0.6,
            },
            "-=0.4"
          );
      });
    };

    // Close popup animation (close button)
    $(document).on(
      "click",
      `.wcf--popup-video-wrapper .wcf--popup-close`,
      function () {
        close_video(VideoAnimation);
        window.VideoAnimation = null;
      }
    );

    const close_video = function (VideoAnimation) {
      if (VideoAnimation) {
        window.VideoAnimation.timeScale(1.6).reverse();
        $(".aae-popup-content-container").html("");
      }
    };

    // Video Box
    const video_box = function ($currentEle) {
      const video_box_video = $(".thumb video", $currentEle);
      if (video_box_video.length) {
        $(".wcf--video-box", $currentEle).hover(
          function () {
            video_box_video.get(0).play();
          },
          function () {
            video_box_video.get(0).pause();
            video_box_video.get(0).currentTime = 0;
          }
        );
      }
    };

    let video_widgets = ["video-box", "video-box-slider"];

    for (const widget of video_widgets) {
      elementorFrontend.hooks.addAction(
        `frontend/element_ready/wcf--${widget}.default`,
        video_box
      );
    }

    elementorFrontend.hooks.addAction(
      `frontend/element_ready/wcf--video-popup.default`,
      video_popup
    );
    elementorFrontend.hooks.addAction(
      `frontend/element_ready/wcf--video-box.default`,
      video_popup
    );
    elementorFrontend.hooks.addAction(
      `frontend/element_ready/wcf--video-box-slider.default`,
      video_popup
    );
  });
})(jQuery);

function aaerefreshOnImageLoad() {
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    // if it’s already loaded, you can skip
    if (img.complete) return;
    img.addEventListener("load", () => {
      ScrollTrigger.refresh();
    });
  });
}

// run it on DOM ready (or after you inject triggers)
document.addEventListener("DOMContentLoaded", aaerefreshOnImageLoad);
