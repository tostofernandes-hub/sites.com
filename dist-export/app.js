(function() {
	// \0rolldown/runtime.js
	var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
	// node_modules/react/cjs/react.production.js
	/**
	* @license React
	* react.production.js
	*
	* Copyright (c) Meta Platforms, Inc. and affiliates.
	*
	* This source code is licensed under the MIT license found in the
	* LICENSE file in the root directory of this source tree.
	*/
	var require_react_production = /* @__PURE__ */ __commonJSMin(((exports) => {
		var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
		var REACT_PORTAL_TYPE = Symbol.for("react.portal");
		var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
		var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
		var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
		var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
		var REACT_CONTEXT_TYPE = Symbol.for("react.context");
		var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
		var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
		var REACT_MEMO_TYPE = Symbol.for("react.memo");
		var REACT_LAZY_TYPE = Symbol.for("react.lazy");
		var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
		var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
		var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
		function getIteratorFn(maybeIterable) {
			if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
			maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
			return "function" === typeof maybeIterable ? maybeIterable : null;
		}
		var ReactNoopUpdateQueue = {
			isMounted: function() {
				return !1;
			},
			enqueueForceUpdate: function() {},
			enqueueReplaceState: function() {},
			enqueueSetState: function() {}
		};
		var assign = Object.assign;
		var emptyObject = {};
		function Component(props, context, updater) {
			this.props = props;
			this.context = context;
			this.refs = emptyObject;
			this.updater = updater || ReactNoopUpdateQueue;
		}
		Component.prototype.isReactComponent = {};
		Component.prototype.setState = function(partialState, callback) {
			if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
			this.updater.enqueueSetState(this, partialState, callback, "setState");
		};
		Component.prototype.forceUpdate = function(callback) {
			this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
		};
		function ComponentDummy() {}
		ComponentDummy.prototype = Component.prototype;
		function PureComponent(props, context, updater) {
			this.props = props;
			this.context = context;
			this.refs = emptyObject;
			this.updater = updater || ReactNoopUpdateQueue;
		}
		var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
		pureComponentPrototype.constructor = PureComponent;
		assign(pureComponentPrototype, Component.prototype);
		pureComponentPrototype.isPureReactComponent = !0;
		var isArrayImpl = Array.isArray;
		function noop() {}
		var ReactSharedInternals = {
			H: null,
			A: null,
			T: null,
			S: null
		};
		var hasOwnProperty = Object.prototype.hasOwnProperty;
		function ReactElement(type, key, props) {
			var refProp = props.ref;
			return {
				$$typeof: REACT_ELEMENT_TYPE,
				type,
				key,
				ref: void 0 !== refProp ? refProp : null,
				props
			};
		}
		function cloneAndReplaceKey(oldElement, newKey) {
			return ReactElement(oldElement.type, newKey, oldElement.props);
		}
		function isValidElement(object) {
			return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
		}
		function escape(key) {
			var escaperLookup = {
				"=": "=0",
				":": "=2"
			};
			return "$" + key.replace(/[=:]/g, function(match) {
				return escaperLookup[match];
			});
		}
		var userProvidedKeyEscapeRegex = /\/+/g;
		function getElementKey(element, index) {
			return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
		}
		function resolveThenable(thenable) {
			switch (thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
				default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
					"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
				}, function(error) {
					"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
				})), thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenable.reason;
				}
			}
			throw thenable;
		}
		function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
			var type = typeof children;
			if ("undefined" === type || "boolean" === type) children = null;
			var invokeCallback = !1;
			if (null === children) invokeCallback = !0;
			else switch (type) {
				case "bigint":
				case "string":
				case "number":
					invokeCallback = !0;
					break;
				case "object": switch (children.$$typeof) {
					case REACT_ELEMENT_TYPE:
					case REACT_PORTAL_TYPE:
						invokeCallback = !0;
						break;
					case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
				}
			}
			if (invokeCallback) return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
				return c;
			})) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
			invokeCallback = 0;
			var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
			if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
			else if (i = getIteratorFn(children), "function" === typeof i) for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
			else if ("object" === type) {
				if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
				array = String(children);
				throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
			}
			return invokeCallback;
		}
		function mapChildren(children, func, context) {
			if (null == children) return children;
			var result = [], count = 0;
			mapIntoArray(children, result, "", "", function(child) {
				return func.call(context, child, count++);
			});
			return result;
		}
		function lazyInitializer(payload) {
			if (-1 === payload._status) {
				var thenable = (0, payload._result)();
				thenable.then(function(moduleObject) {
					if (0 === payload._status || -1 === payload._status) payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
				}, function(error) {
					if (0 === payload._status || -1 === payload._status) payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
				});
				-1 === payload._status && (payload._status = 0, payload._result = thenable);
			}
			if (1 === payload._status) return payload._result.default;
			throw payload._result;
		}
		var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
			if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
				var event = new window.ErrorEvent("error", {
					bubbles: !0,
					cancelable: !0,
					message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
					error
				});
				if (!window.dispatchEvent(event)) return;
			} else if ("object" === typeof process && "function" === typeof process.emit) {
				process.emit("uncaughtException", error);
				return;
			}
			console.error(error);
		};
		function startTransition(scope) {
			var prevTransition = ReactSharedInternals.T, currentTransition = {};
			currentTransition.types = null !== prevTransition ? prevTransition.types : null;
			ReactSharedInternals.T = currentTransition;
			try {
				var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
				null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
				"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
			} catch (error) {
				reportGlobalError(error);
			} finally {
				null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
			}
		}
		function addTransitionType(type) {
			var transition = ReactSharedInternals.T;
			if (null !== transition) {
				var transitionTypes = transition.types;
				null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
			} else startTransition(addTransitionType.bind(null, type));
		}
		var Children = {
			map: mapChildren,
			forEach: function(children, forEachFunc, forEachContext) {
				mapChildren(children, function() {
					forEachFunc.apply(this, arguments);
				}, forEachContext);
			},
			count: function(children) {
				var n = 0;
				mapChildren(children, function() {
					n++;
				});
				return n;
			},
			toArray: function(children) {
				return mapChildren(children, function(child) {
					return child;
				}) || [];
			},
			only: function(children) {
				if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
				return children;
			}
		};
		exports.Activity = REACT_ACTIVITY_TYPE;
		exports.Children = Children;
		exports.Component = Component;
		exports.Fragment = REACT_FRAGMENT_TYPE;
		exports.Profiler = REACT_PROFILER_TYPE;
		exports.PureComponent = PureComponent;
		exports.StrictMode = REACT_STRICT_MODE_TYPE;
		exports.Suspense = REACT_SUSPENSE_TYPE;
		exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
		exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
		exports.__COMPILER_RUNTIME = {
			__proto__: null,
			c: function(size) {
				return ReactSharedInternals.H.useMemoCache(size);
			}
		};
		exports.addTransitionType = addTransitionType;
		exports.cache = function(fn) {
			return function() {
				return fn.apply(null, arguments);
			};
		};
		exports.cacheSignal = function() {
			return null;
		};
		exports.cloneElement = function(element, config, children) {
			if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
			var props = assign({}, element.props), key = element.key;
			if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
			var propName = arguments.length - 2;
			if (1 === propName) props.children = children;
			else if (1 < propName) {
				for (var childArray = Array(propName), i = 0; i < propName; i++) childArray[i] = arguments[i + 2];
				props.children = childArray;
			}
			return ReactElement(element.type, key, props);
		};
		exports.createContext = function(defaultValue) {
			defaultValue = {
				$$typeof: REACT_CONTEXT_TYPE,
				_currentValue: defaultValue,
				_currentValue2: defaultValue,
				_threadCount: 0,
				Provider: null,
				Consumer: null
			};
			defaultValue.Provider = defaultValue;
			defaultValue.Consumer = {
				$$typeof: REACT_CONSUMER_TYPE,
				_context: defaultValue
			};
			return defaultValue;
		};
		exports.createElement = function(type, config, children) {
			var propName, props = {}, key = null;
			if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
			var childrenLength = arguments.length - 2;
			if (1 === childrenLength) props.children = children;
			else if (1 < childrenLength) {
				for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++) childArray[i] = arguments[i + 2];
				props.children = childArray;
			}
			if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === props[propName] && (props[propName] = childrenLength[propName]);
			return ReactElement(type, key, props);
		};
		exports.createRef = function() {
			return { current: null };
		};
		exports.forwardRef = function(render) {
			return {
				$$typeof: REACT_FORWARD_REF_TYPE,
				render
			};
		};
		exports.isValidElement = isValidElement;
		exports.lazy = function(ctor) {
			return {
				$$typeof: REACT_LAZY_TYPE,
				_payload: {
					_status: -1,
					_result: ctor
				},
				_init: lazyInitializer
			};
		};
		exports.memo = function(type, compare) {
			return {
				$$typeof: REACT_MEMO_TYPE,
				type,
				compare: void 0 === compare ? null : compare
			};
		};
		exports.startTransition = startTransition;
		exports.unstable_useCacheRefresh = function() {
			return ReactSharedInternals.H.useCacheRefresh();
		};
		exports.use = function(usable) {
			return ReactSharedInternals.H.use(usable);
		};
		exports.useActionState = function(action, initialState, permalink) {
			return ReactSharedInternals.H.useActionState(action, initialState, permalink);
		};
		exports.useCallback = function(callback, deps) {
			return ReactSharedInternals.H.useCallback(callback, deps);
		};
		exports.useContext = function(Context) {
			return ReactSharedInternals.H.useContext(Context);
		};
		exports.useDebugValue = function() {};
		exports.useDeferredValue = function(value, initialValue) {
			return ReactSharedInternals.H.useDeferredValue(value, initialValue);
		};
		exports.useEffect = function(create, deps) {
			return ReactSharedInternals.H.useEffect(create, deps);
		};
		exports.useEffectEvent = function(callback) {
			return ReactSharedInternals.H.useEffectEvent(callback);
		};
		exports.useId = function() {
			return ReactSharedInternals.H.useId();
		};
		exports.useImperativeHandle = function(ref, create, deps) {
			return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
		};
		exports.useInsertionEffect = function(create, deps) {
			return ReactSharedInternals.H.useInsertionEffect(create, deps);
		};
		exports.useLayoutEffect = function(create, deps) {
			return ReactSharedInternals.H.useLayoutEffect(create, deps);
		};
		exports.useMemo = function(create, deps) {
			return ReactSharedInternals.H.useMemo(create, deps);
		};
		exports.useOptimistic = function(passthrough, reducer) {
			return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
		};
		exports.useReducer = function(reducer, initialArg, init) {
			return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
		};
		exports.useRef = function(initialValue) {
			return ReactSharedInternals.H.useRef(initialValue);
		};
		exports.useState = function(initialState) {
			return ReactSharedInternals.H.useState(initialState);
		};
		exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
			return ReactSharedInternals.H.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
		};
		exports.useTransition = function() {
			return ReactSharedInternals.H.useTransition();
		};
		exports.version = "19.3.1";
	}));
	// node_modules/react/index.js
	var require_react = /* @__PURE__ */ __commonJSMin(((exports, module) => {
		module.exports = require_react_production();
	}));
	// node_modules/scheduler/cjs/scheduler.production.js
	/**
	* @license React
	* scheduler.production.js
	*
	* Copyright (c) Meta Platforms, Inc. and affiliates.
	*
	* This source code is licensed under the MIT license found in the
	* LICENSE file in the root directory of this source tree.
	*/
	var require_scheduler_production = /* @__PURE__ */ __commonJSMin(((exports) => {
		function push(heap, node) {
			var index = heap.length;
			heap.push(node);
			a: for (; 0 < index;) {
				var parentIndex = index - 1 >>> 1, parent = heap[parentIndex];
				if (0 < compare(parent, node)) heap[parentIndex] = node, heap[index] = parent, index = parentIndex;
				else break a;
			}
		}
		function peek(heap) {
			return 0 === heap.length ? null : heap[0];
		}
		function pop(heap) {
			if (0 === heap.length) return null;
			var first = heap[0], last = heap.pop();
			if (last !== first) {
				heap[0] = last;
				a: for (var index = 0, length = heap.length, halfLength = length >>> 1; index < halfLength;) {
					var leftIndex = 2 * (index + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
					if (0 > compare(left, last)) rightIndex < length && 0 > compare(right, left) ? (heap[index] = right, heap[rightIndex] = last, index = rightIndex) : (heap[index] = left, heap[leftIndex] = last, index = leftIndex);
					else if (rightIndex < length && 0 > compare(right, last)) heap[index] = right, heap[rightIndex] = last, index = rightIndex;
					else break a;
				}
			}
			return first;
		}
		function compare(a, b) {
			var diff = a.sortIndex - b.sortIndex;
			return 0 !== diff ? diff : a.id - b.id;
		}
		exports.unstable_now = void 0;
		if ("object" === typeof performance && "function" === typeof performance.now) {
			var localPerformance = performance;
			exports.unstable_now = function() {
				return localPerformance.now();
			};
		} else {
			var localDate = Date, initialTime = localDate.now();
			exports.unstable_now = function() {
				return localDate.now() - initialTime;
			};
		}
		var taskQueue = [];
		var timerQueue = [];
		var taskIdCounter = 1;
		var currentTask = null;
		var currentPriorityLevel = 3;
		var isPerformingWork = !1;
		var isHostCallbackScheduled = !1;
		var isHostTimeoutScheduled = !1;
		var needsPaint = !1;
		var localSetTimeout = "function" === typeof setTimeout ? setTimeout : null;
		var localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null;
		var localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
		function advanceTimers(currentTime) {
			for (var timer = peek(timerQueue); null !== timer;) {
				if (null === timer.callback) pop(timerQueue);
				else if (timer.startTime <= currentTime) pop(timerQueue), timer.sortIndex = timer.expirationTime, push(taskQueue, timer);
				else break;
				timer = peek(timerQueue);
			}
		}
		function handleTimeout(currentTime) {
			isHostTimeoutScheduled = !1;
			advanceTimers(currentTime);
			if (!isHostCallbackScheduled) if (null !== peek(taskQueue)) isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline());
			else {
				var firstTimer = peek(timerQueue);
				null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
			}
		}
		var isMessageLoopRunning = !1;
		var taskTimeoutID = -1;
		var frameInterval = 5;
		var startTime = -1;
		function shouldYieldToHost() {
			return needsPaint ? !0 : exports.unstable_now() - startTime < frameInterval ? !1 : !0;
		}
		function performWorkUntilDeadline() {
			needsPaint = !1;
			if (isMessageLoopRunning) {
				var currentTime = exports.unstable_now();
				startTime = currentTime;
				var hasMoreWork = !0;
				try {
					a: {
						isHostCallbackScheduled = !1;
						isHostTimeoutScheduled && (isHostTimeoutScheduled = !1, localClearTimeout(taskTimeoutID), taskTimeoutID = -1);
						isPerformingWork = !0;
						var previousPriorityLevel = currentPriorityLevel;
						try {
							b: {
								advanceTimers(currentTime);
								for (currentTask = peek(taskQueue); null !== currentTask && !(currentTask.expirationTime > currentTime && shouldYieldToHost());) {
									var callback = currentTask.callback;
									if ("function" === typeof callback) {
										currentTask.callback = null;
										currentPriorityLevel = currentTask.priorityLevel;
										var continuationCallback = callback(currentTask.expirationTime <= currentTime);
										currentTime = exports.unstable_now();
										if ("function" === typeof continuationCallback) {
											currentTask.callback = continuationCallback;
											advanceTimers(currentTime);
											hasMoreWork = !0;
											break b;
										}
										currentTask === peek(taskQueue) && pop(taskQueue);
										advanceTimers(currentTime);
									} else pop(taskQueue);
									currentTask = peek(taskQueue);
								}
								if (null !== currentTask) hasMoreWork = !0;
								else {
									var firstTimer = peek(timerQueue);
									null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
									hasMoreWork = !1;
								}
							}
							break a;
						} finally {
							currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = !1;
						}
						hasMoreWork = void 0;
					}
				} finally {
					hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = !1;
				}
			}
		}
		var schedulePerformWorkUntilDeadline;
		if ("function" === typeof localSetImmediate) schedulePerformWorkUntilDeadline = function() {
			localSetImmediate(performWorkUntilDeadline);
		};
		else if ("undefined" !== typeof MessageChannel) {
			var channel = new MessageChannel(), port = channel.port2;
			channel.port1.onmessage = performWorkUntilDeadline;
			schedulePerformWorkUntilDeadline = function() {
				port.postMessage(null);
			};
		} else schedulePerformWorkUntilDeadline = function() {
			localSetTimeout(performWorkUntilDeadline, 0);
		};
		function requestHostTimeout(callback, ms) {
			taskTimeoutID = localSetTimeout(function() {
				callback(exports.unstable_now());
			}, ms);
		}
		exports.unstable_IdlePriority = 5;
		exports.unstable_ImmediatePriority = 1;
		exports.unstable_LowPriority = 4;
		exports.unstable_NormalPriority = 3;
		exports.unstable_Profiling = null;
		exports.unstable_UserBlockingPriority = 2;
		exports.unstable_cancelCallback = function(task) {
			task.callback = null;
		};
		exports.unstable_forceFrameRate = function(fps) {
			0 > fps || 125 < fps ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5;
		};
		exports.unstable_getCurrentPriorityLevel = function() {
			return currentPriorityLevel;
		};
		exports.unstable_next = function(eventHandler) {
			switch (currentPriorityLevel) {
				case 1:
				case 2:
				case 3:
					var priorityLevel = 3;
					break;
				default: priorityLevel = currentPriorityLevel;
			}
			var previousPriorityLevel = currentPriorityLevel;
			currentPriorityLevel = priorityLevel;
			try {
				return eventHandler();
			} finally {
				currentPriorityLevel = previousPriorityLevel;
			}
		};
		exports.unstable_requestPaint = function() {
			needsPaint = !0;
		};
		exports.unstable_runWithPriority = function(priorityLevel, eventHandler) {
			switch (priorityLevel) {
				case 1:
				case 2:
				case 3:
				case 4:
				case 5: break;
				default: priorityLevel = 3;
			}
			var previousPriorityLevel = currentPriorityLevel;
			currentPriorityLevel = priorityLevel;
			try {
				return eventHandler();
			} finally {
				currentPriorityLevel = previousPriorityLevel;
			}
		};
		exports.unstable_scheduleCallback = function(priorityLevel, callback, options) {
			var currentTime = exports.unstable_now();
			"object" === typeof options && null !== options ? (options = options.delay, options = "number" === typeof options && 0 < options ? currentTime + options : currentTime) : options = currentTime;
			switch (priorityLevel) {
				case 1:
					var timeout = -1;
					break;
				case 2:
					timeout = 250;
					break;
				case 5:
					timeout = 0x3fffffff;
					break;
				case 4:
					timeout = 1e4;
					break;
				default: timeout = 5e3;
			}
			timeout = options + timeout;
			priorityLevel = {
				id: taskIdCounter++,
				callback,
				priorityLevel,
				startTime: options,
				expirationTime: timeout,
				sortIndex: -1
			};
			options > currentTime ? (priorityLevel.sortIndex = options, push(timerQueue, priorityLevel), null === peek(taskQueue) && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = !0, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = !0, isMessageLoopRunning || (isMessageLoopRunning = !0, schedulePerformWorkUntilDeadline())));
			return priorityLevel;
		};
		exports.unstable_shouldYield = shouldYieldToHost;
		exports.unstable_wrapCallback = function(callback) {
			var parentPriorityLevel = currentPriorityLevel;
			return function() {
				var previousPriorityLevel = currentPriorityLevel;
				currentPriorityLevel = parentPriorityLevel;
				try {
					return callback.apply(this, arguments);
				} finally {
					currentPriorityLevel = previousPriorityLevel;
				}
			};
		};
	}));
	// node_modules/scheduler/index.js
	var require_scheduler = /* @__PURE__ */ __commonJSMin(((exports, module) => {
		module.exports = require_scheduler_production();
	}));
	// node_modules/react-dom/cjs/react-dom.production.js
	/**
	* @license React
	* react-dom.production.js
	*
	* Copyright (c) Meta Platforms, Inc. and affiliates.
	*
	* This source code is licensed under the MIT license found in the
	* LICENSE file in the root directory of this source tree.
	*/
	var require_react_dom_production = /* @__PURE__ */ __commonJSMin(((exports) => {
		var React = require_react();
		function formatProdErrorMessage(code) {
			var url = "https://react.dev/errors/" + code;
			if (1 < arguments.length) {
				url += "?args[]=" + encodeURIComponent(arguments[1]);
				for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
			}
			return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
		}
		function noop() {}
		var Internals = {
			d: {
				f: noop,
				r: function() {
					throw Error(formatProdErrorMessage(522));
				},
				D: noop,
				C: noop,
				L: noop,
				m: noop,
				X: noop,
				S: noop,
				M: noop
			},
			p: 0,
			findDOMNode: null
		};
		var REACT_PORTAL_TYPE = Symbol.for("react.portal");
		var REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable");
		var REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key");
		function createPortal$1(children, containerInfo, implementation) {
			var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
			return {
				$$typeof: REACT_PORTAL_TYPE,
				key: null == key ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
				children,
				containerInfo,
				implementation
			};
		}
		var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
		function getCrossOriginStringAs(as, input) {
			if ("font" === as) return "";
			if ("string" === typeof input) return "use-credentials" === input ? input : "";
		}
		exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
		exports.browser = function(reason) {
			return {
				$$typeof: REACT_RECOVERABLE_TYPE,
				_reason: reason
			};
		};
		exports.createPortal = function(children, container) {
			var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
			if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType) throw Error(formatProdErrorMessage(299));
			return createPortal$1(children, container, null, key);
		};
		exports.flushSync = function(fn) {
			var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
			try {
				if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
			} finally {
				ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
			}
		};
		exports.preconnect = function(href, options) {
			"string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
		};
		exports.prefetchDNS = function(href) {
			"string" === typeof href && Internals.d.D(href);
		};
		exports.preinit = function(href, options) {
			if ("string" === typeof href && options && "string" === typeof options.as) {
				var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
				"style" === as ? Internals.d.S(href, "string" === typeof options.precedence ? options.precedence : void 0, {
					crossOrigin,
					integrity,
					fetchPriority
				}) : "script" === as && Internals.d.X(href, {
					crossOrigin,
					integrity,
					fetchPriority,
					nonce: "string" === typeof options.nonce ? options.nonce : void 0
				});
			}
		};
		exports.preinitModule = function(href, options) {
			if ("string" === typeof href) if ("object" === typeof options && null !== options) {
				if (null == options.as || "script" === options.as) {
					var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
					Internals.d.M(href, {
						crossOrigin,
						integrity: "string" === typeof options.integrity ? options.integrity : void 0,
						nonce: "string" === typeof options.nonce ? options.nonce : void 0,
						fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
					});
				}
			} else options ?? Internals.d.M(href);
		};
		exports.preload = function(href, options) {
			if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
				var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
				Internals.d.L(href, as, {
					crossOrigin,
					integrity: "string" === typeof options.integrity ? options.integrity : void 0,
					nonce: "string" === typeof options.nonce ? options.nonce : void 0,
					type: "string" === typeof options.type ? options.type : void 0,
					fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
					referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
					imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
					imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
					media: "string" === typeof options.media ? options.media : void 0
				});
			}
		};
		exports.preloadModule = function(href, options) {
			if ("string" === typeof href) if (options) {
				var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
				Internals.d.m(href, {
					as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
					crossOrigin,
					integrity: "string" === typeof options.integrity ? options.integrity : void 0,
					nonce: "string" === typeof options.nonce ? options.nonce : void 0,
					fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
				});
			} else Internals.d.m(href);
		};
		exports.requestFormReset = function(form) {
			Internals.d.r(form);
		};
		exports.unstable_batchedUpdates = function(fn, a) {
			return fn(a);
		};
		exports.useFormState = function(action, initialState, permalink) {
			return ReactSharedInternals.H.useFormState(action, initialState, permalink);
		};
		exports.useFormStatus = function() {
			return ReactSharedInternals.H.useHostTransitionStatus();
		};
		exports.version = "19.3.1";
	}));
	// node_modules/react-dom/index.js
	var require_react_dom = /* @__PURE__ */ __commonJSMin(((exports, module) => {
		function checkDCE() {
			if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
			try {
				__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
			} catch (err) {
				console.error(err);
			}
		}
		checkDCE();
		module.exports = require_react_dom_production();
	}));
	// node_modules/react-dom/cjs/react-dom-client.production.js
	/**
	* @license React
	* react-dom-client.production.js
	*
	* Copyright (c) Meta Platforms, Inc. and affiliates.
	*
	* This source code is licensed under the MIT license found in the
	* LICENSE file in the root directory of this source tree.
	*/
	var require_react_dom_client_production = /* @__PURE__ */ __commonJSMin(((exports) => {
		var Scheduler = require_scheduler();
		var React = require_react();
		var ReactDOM = require_react_dom();
		function formatProdErrorMessage(code) {
			var url = "https://react.dev/errors/" + code;
			if (1 < arguments.length) {
				url += "?args[]=" + encodeURIComponent(arguments[1]);
				for (var i = 2; i < arguments.length; i++) url += "&args[]=" + encodeURIComponent(arguments[i]);
			}
			return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
		}
		function isValidContainer(node) {
			return !(!node || 1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType);
		}
		function getNearestMountedFiber(fiber) {
			for (var node = fiber, nextNode = node; nextNode && !nextNode.alternate;) node = nextNode, 0 !== (node.flags & 4098) && (fiber = node.return), nextNode = node.return;
			for (; node.return;) node = node.return;
			return 3 === node.tag ? fiber : null;
		}
		function getSuspenseInstanceFromFiber(fiber) {
			if (13 === fiber.tag) {
				var suspenseState = fiber.memoizedState;
				null === suspenseState && (fiber = fiber.alternate, null !== fiber && (suspenseState = fiber.memoizedState));
				if (null !== suspenseState) return suspenseState.dehydrated;
			}
			return null;
		}
		function getActivityInstanceFromFiber(fiber) {
			if (31 === fiber.tag) {
				var activityState = fiber.memoizedState;
				null === activityState && (fiber = fiber.alternate, null !== fiber && (activityState = fiber.memoizedState));
				if (null !== activityState) return activityState.dehydrated;
			}
			return null;
		}
		function assertIsMounted(fiber) {
			if (getNearestMountedFiber(fiber) !== fiber) throw Error(formatProdErrorMessage(188));
		}
		function findCurrentFiberUsingSlowPath(fiber) {
			var alternate = fiber.alternate;
			if (!alternate) {
				alternate = getNearestMountedFiber(fiber);
				if (null === alternate) throw Error(formatProdErrorMessage(188));
				return alternate !== fiber ? null : fiber;
			}
			for (var a = fiber, b = alternate;;) {
				var parentA = a.return;
				if (null === parentA) break;
				var parentB = parentA.alternate;
				if (null === parentB) {
					b = parentA.return;
					if (null !== b) {
						a = b;
						continue;
					}
					break;
				}
				if (parentA.child === parentB.child) {
					for (parentB = parentA.child; parentB;) {
						if (parentB === a) return assertIsMounted(parentA), fiber;
						if (parentB === b) return assertIsMounted(parentA), alternate;
						parentB = parentB.sibling;
					}
					throw Error(formatProdErrorMessage(188));
				}
				if (a.return !== b.return) a = parentA, b = parentB;
				else {
					for (var didFindChild = !1, child$0 = parentA.child; child$0;) {
						if (child$0 === a) {
							didFindChild = !0;
							a = parentA;
							b = parentB;
							break;
						}
						if (child$0 === b) {
							didFindChild = !0;
							b = parentA;
							a = parentB;
							break;
						}
						child$0 = child$0.sibling;
					}
					if (!didFindChild) {
						for (child$0 = parentB.child; child$0;) {
							if (child$0 === a) {
								didFindChild = !0;
								a = parentB;
								b = parentA;
								break;
							}
							if (child$0 === b) {
								didFindChild = !0;
								b = parentB;
								a = parentA;
								break;
							}
							child$0 = child$0.sibling;
						}
						if (!didFindChild) throw Error(formatProdErrorMessage(189));
					}
				}
				if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
			}
			if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
			return a.stateNode.current === a ? fiber : alternate;
		}
		function findCurrentHostFiberImpl(node) {
			var tag = node.tag;
			if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
			for (node = node.child; null !== node;) {
				tag = findCurrentHostFiberImpl(node);
				if (null !== tag) return tag;
				node = node.sibling;
			}
			return null;
		}
		function traverseVisibleInstancesAndTextInstances(child, searchWithinHosts, fn, a, b, c) {
			for (; null !== child;) {
				if ((5 === child.tag || 27 === child.tag || 6 === child.tag) && fn(child, a, b, c) || (22 !== child.tag || null === child.memoizedState) && (searchWithinHosts || 5 !== child.tag && 27 !== child.tag) && traverseVisibleInstancesAndTextInstances(child.child, searchWithinHosts, fn, a, b, c)) return !0;
				child = child.sibling;
			}
			return !1;
		}
		function getFragmentParentInstanceOrContainerFiber(fiber) {
			for (fiber = fiber.return; null !== fiber;) {
				if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) return fiber;
				fiber = fiber.return;
			}
			return null;
		}
		function fiberIsPortaledIntoHost(fiber) {
			var foundPortalParent = !1;
			for (fiber = fiber.return; null !== fiber;) {
				4 === fiber.tag && (foundPortalParent = !0);
				if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) break;
				fiber = fiber.return;
			}
			return foundPortalParent;
		}
		function getFragmentInstanceOrTextInstanceSiblings(fiber) {
			var result = [null, null], parentHostFiber = getFragmentParentInstanceOrContainerFiber(fiber);
			if (null === parentHostFiber) return result;
			findFragmentInstanceOrTextInstanceSiblings(result, fiber, parentHostFiber.child, { foundSelf: !1 });
			return result;
		}
		function findFragmentInstanceOrTextInstanceSiblings(result, self, child, state) {
			for (; null !== child;) {
				if (child === self) state.foundSelf = !0;
				else if (5 === child.tag || 27 === child.tag || 6 === child.tag) {
					if (state.foundSelf) return result[1] = child, !0;
					result[0] = child;
				} else if ((22 !== child.tag || null === child.memoizedState) && findFragmentInstanceOrTextInstanceSiblings(result, self, child.child, state)) return !0;
				child = child.sibling;
			}
			return !1;
		}
		function getInstanceFromHostFiber(fiber) {
			switch (fiber.tag) {
				case 5:
				case 27:
				case 6: return fiber.stateNode;
				case 3: return fiber.stateNode.containerInfo;
				default: throw Error(formatProdErrorMessage(559));
			}
		}
		var searchTarget = null;
		var searchBoundary = null;
		function isFiberPrecedingCheck(child, target, boundary) {
			return child === boundary ? !0 : child === target ? (searchTarget = child, !0) : !1;
		}
		function isFiberFollowingCheck(child, target, boundary) {
			return child === boundary ? (searchBoundary = child, !1) : child === target ? (null !== searchBoundary && (searchTarget = child), !0) : !1;
		}
		function getParentForFragmentAncestors(inst) {
			if (null === inst) return null;
			do
				inst = null === inst ? null : inst.return;
			while (inst && 5 !== inst.tag && 27 !== inst.tag && 3 !== inst.tag);
			return inst ? inst : null;
		}
		function getLowestCommonAncestor(instA, instB, getParent) {
			for (var depthA = 0, tempA = instA; tempA; tempA = getParent(tempA)) depthA++;
			tempA = 0;
			for (var tempB = instB; tempB; tempB = getParent(tempB)) tempA++;
			for (; 0 < depthA - tempA;) instA = getParent(instA), depthA--;
			for (; 0 < tempA - depthA;) instB = getParent(instB), tempA--;
			for (; depthA--;) {
				if (instA === instB || null !== instB && instA === instB.alternate) return instA;
				instA = getParent(instA);
				instB = getParent(instB);
			}
			return null;
		}
		var assign = Object.assign;
		var REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element");
		var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
		var REACT_PORTAL_TYPE = Symbol.for("react.portal");
		var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
		var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
		var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
		var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
		var REACT_CONTEXT_TYPE = Symbol.for("react.context");
		var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
		var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
		var REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list");
		var REACT_MEMO_TYPE = Symbol.for("react.memo");
		var REACT_LAZY_TYPE = Symbol.for("react.lazy");
		var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
		var REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden");
		var REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel");
		var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
		var REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable");
		var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
		function getIteratorFn(maybeIterable) {
			if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
			maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
			return "function" === typeof maybeIterable ? maybeIterable : null;
		}
		var REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
		function getComponentNameFromType(type) {
			if (null == type) return null;
			if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
			if ("string" === typeof type) return type;
			switch (type) {
				case REACT_FRAGMENT_TYPE: return "Fragment";
				case REACT_PROFILER_TYPE: return "Profiler";
				case REACT_STRICT_MODE_TYPE: return "StrictMode";
				case REACT_SUSPENSE_TYPE: return "Suspense";
				case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
				case REACT_ACTIVITY_TYPE: return "Activity";
				case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
			}
			if ("object" === typeof type) switch (type.$$typeof) {
				case REACT_PORTAL_TYPE: return "Portal";
				case REACT_CONTEXT_TYPE: return type.displayName || "Context";
				case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
				case REACT_FORWARD_REF_TYPE:
					var innerType = type.render;
					type = type.displayName;
					type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
					return type;
				case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
				case REACT_LAZY_TYPE:
					innerType = type._payload;
					type = type._init;
					try {
						return getComponentNameFromType(type(innerType));
					} catch (x) {}
			}
			return null;
		}
		var isArrayImpl = Array.isArray;
		var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
		var ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
		var sharedNotPendingObject = {
			pending: !1,
			data: null,
			method: null,
			action: null
		};
		var valueStack = [];
		var index = -1;
		function createCursor(defaultValue) {
			return { current: defaultValue };
		}
		function pop(cursor) {
			0 > index || (cursor.current = valueStack[index], valueStack[index] = null, index--);
		}
		function push(cursor, value) {
			index++;
			valueStack[index] = cursor.current;
			cursor.current = value;
		}
		var contextStackCursor = createCursor(null);
		var contextFiberStackCursor = createCursor(null);
		var rootInstanceStackCursor = createCursor(null);
		var hostTransitionProviderCursor = createCursor(null);
		function pushHostContainer(fiber, nextRootInstance) {
			push(rootInstanceStackCursor, nextRootInstance);
			push(contextFiberStackCursor, fiber);
			push(contextStackCursor, null);
			switch (nextRootInstance.nodeType) {
				case 9:
				case 11:
					fiber = (fiber = nextRootInstance.documentElement) ? (fiber = fiber.namespaceURI) ? getOwnHostContext(fiber) : 0 : 0;
					break;
				default: if (fiber = nextRootInstance.tagName, nextRootInstance = nextRootInstance.namespaceURI) nextRootInstance = getOwnHostContext(nextRootInstance), fiber = getChildHostContextProd(nextRootInstance, fiber);
				else switch (fiber) {
					case "svg":
						fiber = 1;
						break;
					case "math":
						fiber = 2;
						break;
					default: fiber = 0;
				}
			}
			pop(contextStackCursor);
			push(contextStackCursor, fiber);
		}
		function popHostContainer() {
			pop(contextStackCursor);
			pop(contextFiberStackCursor);
			pop(rootInstanceStackCursor);
		}
		function pushHostContext(fiber) {
			var stateHook = fiber.memoizedState;
			null !== stateHook && (HostTransitionContext._currentValue = stateHook.memoizedState, push(hostTransitionProviderCursor, fiber));
			stateHook = contextStackCursor.current;
			var JSCompiler_inline_result = getChildHostContextProd(stateHook, fiber.type);
			stateHook !== JSCompiler_inline_result && (push(contextFiberStackCursor, fiber), push(contextStackCursor, JSCompiler_inline_result));
		}
		function popHostContext(fiber) {
			contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor));
			hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), HostTransitionContext._currentValue = sharedNotPendingObject);
		}
		var prefix;
		var suffix;
		function describeBuiltInComponentFrame(name) {
			if (void 0 === prefix) try {
				throw Error();
			} catch (x) {
				var match = x.stack.trim().match(/\n( *(at )?)/);
				prefix = match && match[1] || "";
				suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
			}
			return "\n" + prefix + name + suffix;
		}
		var reentry = !1;
		function describeNativeComponentFrame(fn, construct) {
			if (!fn || reentry) return "";
			reentry = !0;
			var previousPrepareStackTrace = Error.prepareStackTrace;
			Error.prepareStackTrace = void 0;
			try {
				var RunInRootFrame = { DetermineComponentFrameRoot: function() {
					try {
						if (construct) {
							var Fake = function() {
								throw Error();
							};
							Object.defineProperty(Fake.prototype, "props", { set: function() {
								throw Error();
							} });
							if ("object" === typeof Reflect && Reflect.construct) {
								try {
									Reflect.construct(Fake, []);
								} catch (x) {
									var control = x;
								}
								Reflect.construct(fn, [], Fake);
							} else {
								try {
									Fake.call();
								} catch (x$1) {
									control = x$1;
								}
								Fake = !1;
								try {
									var prevProps = Object.getOwnPropertyDescriptor(fn.prototype, "props");
									Object.defineProperty(fn.prototype, "props", {
										configurable: !0,
										set: function() {
											throw Error();
										}
									});
									Fake = !0;
									new fn();
								} finally {
									Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
								}
							}
						} else {
							try {
								throw Error();
							} catch (x$2) {
								control = x$2;
							}
							(Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {});
						}
					} catch (sample) {
						if (sample && control && "string" === typeof sample.stack) return [sample.stack, control.stack];
					}
					return [null, null];
				} };
				RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
				var namePropDescriptor = Object.getOwnPropertyDescriptor(RunInRootFrame.DetermineComponentFrameRoot, "name");
				namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(RunInRootFrame.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
				var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
				if (sampleStack && controlStack) {
					var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
					for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot");) RunInRootFrame++;
					for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes("DetermineComponentFrameRoot");) namePropDescriptor++;
					if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length) for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor];) namePropDescriptor--;
					for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--) if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
						if (1 !== RunInRootFrame || 1 !== namePropDescriptor) do
							if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
								var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
								fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
								return frame;
							}
						while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
						break;
					}
				}
			} finally {
				reentry = !1, Error.prepareStackTrace = previousPrepareStackTrace;
			}
			return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
		}
		function describeFiber(fiber, childFiber) {
			switch (fiber.tag) {
				case 26:
				case 27:
				case 5: return describeBuiltInComponentFrame(fiber.type);
				case 16: return describeBuiltInComponentFrame("Lazy");
				case 13: return fiber.child !== childFiber && null !== childFiber ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
				case 19: return describeBuiltInComponentFrame("SuspenseList");
				case 0:
				case 15: return describeNativeComponentFrame(fiber.type, !1);
				case 11: return describeNativeComponentFrame(fiber.type.render, !1);
				case 1: return describeNativeComponentFrame(fiber.type, !0);
				case 31: return describeBuiltInComponentFrame("Activity");
				case 30: return describeBuiltInComponentFrame("ViewTransition");
				default: return "";
			}
		}
		function getStackByFiberInDevAndProd(workInProgress) {
			try {
				var info = "", previous = null;
				do
					info += describeFiber(workInProgress, previous), previous = workInProgress, workInProgress = workInProgress.return;
				while (workInProgress);
				return info;
			} catch (x) {
				return "\nError generating stack: " + x.message + "\n" + x.stack;
			}
		}
		var hasOwnProperty = Object.prototype.hasOwnProperty;
		var scheduleCallback$3 = Scheduler.unstable_scheduleCallback;
		var cancelCallback$1 = Scheduler.unstable_cancelCallback;
		var shouldYield = Scheduler.unstable_shouldYield;
		var requestPaint = Scheduler.unstable_requestPaint;
		var now = Scheduler.unstable_now;
		var getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel;
		var ImmediatePriority = Scheduler.unstable_ImmediatePriority;
		var UserBlockingPriority = Scheduler.unstable_UserBlockingPriority;
		var NormalPriority$1 = Scheduler.unstable_NormalPriority;
		var LowPriority = Scheduler.unstable_LowPriority;
		var IdlePriority = Scheduler.unstable_IdlePriority;
		var log$1 = Scheduler.log;
		var unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue;
		var rendererID = null;
		var injectedHook = null;
		function setIsStrictModeForDevtools(newIsStrictMode) {
			"function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
			if (injectedHook && "function" === typeof injectedHook.setStrictMode) try {
				injectedHook.setStrictMode(rendererID, newIsStrictMode);
			} catch (err) {}
		}
		var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback;
		var log = Math.log;
		var LN2 = Math.LN2;
		function clz32Fallback(x) {
			x >>>= 0;
			return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
		}
		var nextTransitionUpdateLane = 256;
		var nextTransitionDeferredLane = 262144;
		var nextRetryLane = 4194304;
		function getHighestPriorityLanes(lanes) {
			var pendingSyncLanes = lanes & 42;
			if (0 !== pendingSyncLanes) return pendingSyncLanes;
			switch (lanes & -lanes) {
				case 1: return 1;
				case 2: return 2;
				case 4: return 4;
				case 8: return 8;
				case 16: return 16;
				case 32: return 32;
				case 64: return 64;
				case 128: return 128;
				case 256:
				case 512:
				case 1024:
				case 2048:
				case 4096:
				case 8192:
				case 16384:
				case 32768:
				case 65536:
				case 131072: return lanes & -lanes;
				case 262144:
				case 524288:
				case 1048576:
				case 2097152: return lanes & 3932160;
				case 4194304:
				case 8388608:
				case 16777216:
				case 33554432: return lanes & 62914560;
				case 67108864: return 67108864;
				case 0x8000000: return 0x8000000;
				case 268435456: return 268435456;
				case 536870912: return 536870912;
				case 0x40000000: return 0;
				default: return lanes;
			}
		}
		function getNextLanes(root, wipLanes, rootHasPendingCommit) {
			var pendingLanes = root.pendingLanes;
			if (0 === pendingLanes) return 0;
			var nextLanes = 0, suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes;
			root = root.warmLanes;
			var nonIdlePendingLanes = pendingLanes & 0x7ffffff;
			0 !== nonIdlePendingLanes ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, 0 !== pendingLanes ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, 0 !== nonIdlePendingLanes ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
			return 0 === nextLanes ? 0 : 0 !== wipLanes && wipLanes !== nextLanes && 0 === (wipLanes & suspendedLanes) && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || 32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)) ? wipLanes : nextLanes;
		}
		function checkIfRootIsPrerendering(root, renderLanes) {
			return 0 === (root.pendingLanes & ~(root.suspendedLanes & ~root.pingedLanes) & renderLanes);
		}
		function getEntangledLanes(root, renderLanes) {
			0 !== (renderLanes & 8) && (renderLanes |= renderLanes & 32);
			var allEntangledLanes = root.entangledLanes;
			if (0 !== allEntangledLanes) for (root = root.entanglements, allEntangledLanes &= renderLanes; 0 < allEntangledLanes;) {
				var index$4 = 31 - clz32(allEntangledLanes), lane = 1 << index$4;
				renderLanes |= root[index$4];
				allEntangledLanes &= ~lane;
			}
			return renderLanes;
		}
		function computeExpirationTime(lane, currentTime) {
			switch (lane) {
				case 1:
				case 2:
				case 4:
				case 8:
				case 64: return currentTime + 250;
				case 16:
				case 32:
				case 128:
				case 256:
				case 512:
				case 1024:
				case 2048:
				case 4096:
				case 8192:
				case 16384:
				case 32768:
				case 65536:
				case 131072:
				case 262144:
				case 524288:
				case 1048576:
				case 2097152: return currentTime + 5e3;
				case 4194304:
				case 8388608:
				case 16777216:
				case 33554432: return -1;
				case 67108864:
				case 0x8000000:
				case 268435456:
				case 536870912:
				case 0x40000000: return -1;
				default: return -1;
			}
		}
		function claimNextRetryLane() {
			var lane = nextRetryLane;
			nextRetryLane <<= 1;
			0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
			return lane;
		}
		function createLaneMap(initial) {
			for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
			return laneMap;
		}
		function markRootUpdated$1(root, updateLane) {
			root.pendingLanes |= updateLane;
			268435456 !== updateLane && (root.suspendedLanes = 0, root.pingedLanes = 0, root.warmLanes = 0);
		}
		function markRootFinished(root, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
			var previouslyPendingLanes = root.pendingLanes;
			root.pendingLanes = remainingLanes;
			root.suspendedLanes = 0;
			root.pingedLanes = 0;
			root.warmLanes = 0;
			root.expiredLanes &= remainingLanes;
			root.entangledLanes &= remainingLanes;
			root.errorRecoveryDisabledLanes &= remainingLanes;
			root.shellSuspendCounter = 0;
			var entanglements = root.entanglements, expirationTimes = root.expirationTimes, hiddenUpdates = root.hiddenUpdates;
			for (remainingLanes = previouslyPendingLanes & ~remainingLanes; 0 < remainingLanes;) {
				var index$7 = 31 - clz32(remainingLanes), lane = 1 << index$7;
				entanglements[index$7] = 0;
				expirationTimes[index$7] = -1;
				var hiddenUpdatesForLane = hiddenUpdates[index$7];
				if (null !== hiddenUpdatesForLane) for (hiddenUpdates[index$7] = null, index$7 = 0; index$7 < hiddenUpdatesForLane.length; index$7++) {
					var update = hiddenUpdatesForLane[index$7];
					null !== update && (update.lane &= -536870913);
				}
				remainingLanes &= ~lane;
			}
			0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, 0);
			0 !== suspendedRetryLanes && 0 === updatedLanes && 0 !== root.tag && (root.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
		}
		function markSpawnedDeferredLane(root, spawnedLane, entangledLanes) {
			root.pendingLanes |= spawnedLane;
			root.suspendedLanes &= ~spawnedLane;
			var spawnedLaneIndex = 31 - clz32(spawnedLane);
			root.entangledLanes |= spawnedLane;
			root.entanglements[spawnedLaneIndex] = root.entanglements[spawnedLaneIndex] | 0x40000000 | entangledLanes & 261930;
		}
		function markRootEntangled(root, entangledLanes) {
			var rootEntangledLanes = root.entangledLanes |= entangledLanes;
			for (root = root.entanglements; rootEntangledLanes;) {
				var index$8 = 31 - clz32(rootEntangledLanes), lane = 1 << index$8;
				lane & entangledLanes | root[index$8] & entangledLanes && (root[index$8] |= entangledLanes);
				rootEntangledLanes &= ~lane;
			}
		}
		function getBumpedLaneForHydration(root, renderLanes) {
			var renderLane = renderLanes & -renderLanes;
			renderLane = 0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
			return 0 !== (renderLane & (root.suspendedLanes | renderLanes)) ? 0 : renderLane;
		}
		function getBumpedLaneForHydrationByLane(lane) {
			switch (lane) {
				case 2:
					lane = 1;
					break;
				case 8:
					lane = 4;
					break;
				case 32:
					lane = 16;
					break;
				case 256:
				case 512:
				case 1024:
				case 2048:
				case 4096:
				case 8192:
				case 16384:
				case 32768:
				case 65536:
				case 131072:
				case 262144:
				case 524288:
				case 1048576:
				case 2097152:
				case 4194304:
				case 8388608:
				case 16777216:
				case 33554432:
					lane = 128;
					break;
				case 268435456:
					lane = 0x8000000;
					break;
				default: lane = 0;
			}
			return lane;
		}
		function lanesToEventPriority(lanes) {
			lanes &= -lanes;
			return 2 < lanes ? 8 < lanes ? 0 !== (lanes & 0x7ffffff) ? 32 : 268435456 : 8 : 2;
		}
		function resolveUpdatePriority() {
			var updatePriority = ReactDOMSharedInternals.p;
			if (0 !== updatePriority) return updatePriority;
			updatePriority = window.event;
			return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
		}
		function runWithPriority(priority, fn) {
			var previousPriority = ReactDOMSharedInternals.p;
			try {
				return ReactDOMSharedInternals.p = priority, fn();
			} finally {
				ReactDOMSharedInternals.p = previousPriority;
			}
		}
		var randomKey = Math.random().toString(36).slice(2);
		var internalInstanceKey = "__reactFiber$" + randomKey;
		var internalPropsKey = "__reactProps$" + randomKey;
		var internalContainerInstanceKey = "__reactContainer$" + randomKey;
		var internalEventHandlersKey = "__reactEvents$" + randomKey;
		var internalEventHandlerListenersKey = "__reactListeners$" + randomKey;
		var internalEventHandlesSetKey = "__reactHandles$" + randomKey;
		var internalRootNodeResourcesKey = "__reactResources$" + randomKey;
		var internalHoistableMarker = "__reactMarker$" + randomKey;
		var internalLoadPendingKey = "__reactLoad$" + randomKey;
		function detachDeletedInstance(node) {
			delete node[internalInstanceKey];
			delete node[internalPropsKey];
			delete node[internalEventHandlerListenersKey];
			delete node[internalEventHandlesSetKey];
		}
		function getClosestInstanceFromNode(targetNode) {
			var targetInst;
			if (targetInst = targetNode[internalInstanceKey]) return targetInst;
			for (var parentNode = targetNode.parentNode; parentNode;) {
				if (targetInst = parentNode[internalContainerInstanceKey] || parentNode[internalInstanceKey]) {
					parentNode = targetInst.alternate;
					if (null !== targetInst.child || null !== parentNode && null !== parentNode.child) for (targetNode = getParentHydrationBoundary(targetNode); null !== targetNode;) {
						if (parentNode = targetNode[internalInstanceKey]) return parentNode;
						targetNode = getParentHydrationBoundary(targetNode);
					}
					return targetInst;
				}
				targetNode = parentNode;
				parentNode = targetNode.parentNode;
			}
			return null;
		}
		function getInstanceFromNode(node) {
			if (node = node[internalInstanceKey] || node[internalContainerInstanceKey]) {
				var tag = node.tag;
				if (5 === tag || 6 === tag || 13 === tag || 31 === tag || 26 === tag || 27 === tag || 3 === tag) return node;
			}
			return null;
		}
		function getNodeFromInstance(inst) {
			var tag = inst.tag;
			if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
			throw Error(formatProdErrorMessage(33));
		}
		function getResourcesFromRoot(root) {
			var resources = root[internalRootNodeResourcesKey];
			resources || (resources = root[internalRootNodeResourcesKey] = {
				hoistableStyles: /* @__PURE__ */ new Map(),
				hoistableScripts: /* @__PURE__ */ new Map()
			});
			return resources;
		}
		function markNodeAsHoistable(node) {
			node[internalHoistableMarker] = !0;
		}
		function clearPendingLoadOnNode(node) {
			node[internalLoadPendingKey] = void 0;
		}
		var allNativeEvents = /* @__PURE__ */ new Set();
		var registrationNameDependencies = {};
		function registerTwoPhaseEvent(registrationName, dependencies) {
			registerDirectEvent(registrationName, dependencies);
			registerDirectEvent(registrationName + "Capture", dependencies);
		}
		function registerDirectEvent(registrationName, dependencies) {
			registrationNameDependencies[registrationName] = dependencies;
			for (registrationName = 0; registrationName < dependencies.length; registrationName++) allNativeEvents.add(dependencies[registrationName]);
		}
		var VALID_ATTRIBUTE_NAME_REGEX = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$");
		var illegalAttributeNameCache = {};
		var validatedAttributeNameCache = {};
		function isAttributeNameSafe(attributeName) {
			if (hasOwnProperty.call(validatedAttributeNameCache, attributeName)) return !0;
			if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return !1;
			if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName)) return validatedAttributeNameCache[attributeName] = !0;
			illegalAttributeNameCache[attributeName] = !0;
			return !1;
		}
		var viewTransitionMutationContext = !1;
		function pushMutationContext() {
			var prev = viewTransitionMutationContext;
			viewTransitionMutationContext = !1;
			return prev;
		}
		function setValueForAttribute(node, name, value) {
			if (isAttributeNameSafe(name)) if (null === value) node.removeAttribute(name);
			else {
				switch (typeof value) {
					case "undefined":
					case "function":
					case "symbol":
						node.removeAttribute(name);
						return;
					case "boolean":
						var prefix$10 = name.toLowerCase().slice(0, 5);
						if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
							node.removeAttribute(name);
							return;
						}
				}
				node.setAttribute(name, value);
			}
		}
		function setValueForKnownAttribute(node, name, value) {
			if (null === value) node.removeAttribute(name);
			else {
				switch (typeof value) {
					case "undefined":
					case "function":
					case "symbol":
					case "boolean":
						node.removeAttribute(name);
						return;
				}
				node.setAttribute(name, value);
			}
		}
		function setValueForNamespacedAttribute(node, namespace, name, value) {
			if (null === value) node.removeAttribute(name);
			else {
				switch (typeof value) {
					case "undefined":
					case "function":
					case "symbol":
					case "boolean":
						node.removeAttribute(name);
						return;
				}
				node.setAttributeNS(namespace, name, value);
			}
		}
		function getToStringValue(value) {
			switch (typeof value) {
				case "bigint":
				case "boolean":
				case "number":
				case "string":
				case "undefined": return value;
				case "object": return value;
				default: return "";
			}
		}
		function isCheckable(elem) {
			var type = elem.type;
			return (elem = elem.nodeName) && "input" === elem.toLowerCase() && ("checkbox" === type || "radio" === type);
		}
		function trackValueOnNode(node, valueField, currentValue) {
			var descriptor = Object.getOwnPropertyDescriptor(node.constructor.prototype, valueField);
			if (!node.hasOwnProperty(valueField) && "undefined" !== typeof descriptor && "function" === typeof descriptor.get && "function" === typeof descriptor.set) {
				var get = descriptor.get, set = descriptor.set;
				Object.defineProperty(node, valueField, {
					configurable: !0,
					get: function() {
						return get.call(this);
					},
					set: function(value) {
						currentValue = "" + value;
						set.call(this, value);
					}
				});
				Object.defineProperty(node, valueField, { enumerable: descriptor.enumerable });
				return {
					getValue: function() {
						return currentValue;
					},
					setValue: function(value) {
						currentValue = "" + value;
					},
					stopTracking: function() {
						node._valueTracker = null;
						delete node[valueField];
					}
				};
			}
		}
		function track(node) {
			if (!node._valueTracker) {
				var valueField = isCheckable(node) ? "checked" : "value";
				node._valueTracker = trackValueOnNode(node, valueField, "" + node[valueField]);
			}
		}
		function updateValueIfChanged(node) {
			if (!node) return !1;
			var tracker = node._valueTracker;
			if (!tracker) return !0;
			var lastValue = tracker.getValue();
			var value = "";
			node && (value = isCheckable(node) ? node.checked ? "true" : "false" : node.value);
			node = value;
			return node !== lastValue ? (tracker.setValue(node), !0) : !1;
		}
		var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
		function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
			return value.replace(escapeSelectorAttributeValueInsideDoubleQuotesRegex, function(ch) {
				return "\\" + ch.charCodeAt(0).toString(16) + " ";
			});
		}
		function updateInput(element, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name) {
			element.name = "";
			null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type ? element.type = type : element.removeAttribute("type");
			if (null != value) if ("number" === type) {
				if (0 === value && "" === element.value || element.value != value) element.value = "" + getToStringValue(value);
			} else element.value !== "" + getToStringValue(value) && (element.value = "" + getToStringValue(value));
			else "submit" !== type && "reset" !== type || element.removeAttribute("value");
			null != value ? "number" === type && element.value == value ? setDefaultValue(element, getToStringValue(element.value)) : setDefaultValue(element, getToStringValue(value)) : null != defaultValue ? setDefaultValue(element, getToStringValue(defaultValue)) : null != lastDefaultValue && element.removeAttribute("value");
			null == checked && null != defaultChecked && (element.defaultChecked = !!defaultChecked);
			null != checked && (element.checked = checked && "function" !== typeof checked && "symbol" !== typeof checked);
			null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name ? element.name = "" + getToStringValue(name) : element.removeAttribute("name");
		}
		function initInput(element, value, defaultValue, checked, defaultChecked, type, name, isHydrating) {
			null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type && (element.type = type);
			if (null != value || null != defaultValue) {
				if (!("submit" !== type && "reset" !== type || void 0 !== value && null !== value)) {
					track(element);
					return;
				}
				defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
				value = null != value ? "" + getToStringValue(value) : defaultValue;
				isHydrating || value === element.value || (element.value = value);
				element.defaultValue = value;
			}
			checked = null != checked ? checked : defaultChecked;
			checked = "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
			element.checked = isHydrating ? element.checked : !!checked;
			element.defaultChecked = !!checked;
			null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name && (element.name = name);
			track(element);
		}
		function setDefaultValue(node, value) {
			node.defaultValue !== "" + value && (node.defaultValue = "" + value);
		}
		function updateOptions(node, multiple, propValue, setDefaultSelected) {
			node = node.options;
			if (multiple) {
				multiple = {};
				for (var i = 0; i < propValue.length; i++) multiple["$" + propValue[i]] = !0;
				for (propValue = 0; propValue < node.length; propValue++) i = multiple.hasOwnProperty("$" + node[propValue].value), node[propValue].selected !== i && (node[propValue].selected = i), i && setDefaultSelected && (node[propValue].defaultSelected = !0);
			} else {
				propValue = "" + getToStringValue(propValue);
				multiple = null;
				for (i = 0; i < node.length; i++) {
					if (node[i].value === propValue) {
						node[i].selected = !0;
						setDefaultSelected && (node[i].defaultSelected = !0);
						return;
					}
					null !== multiple || node[i].disabled || (multiple = node[i]);
				}
				null !== multiple && (multiple.selected = !0);
			}
		}
		function updateTextarea(element, value, defaultValue) {
			if (null != value && (value = "" + getToStringValue(value), value !== element.value && (element.value = value), null == defaultValue)) {
				element.defaultValue !== value && (element.defaultValue = value);
				return;
			}
			element.defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
		}
		function initTextarea(element, value, defaultValue, children) {
			if (null == value) {
				if (null != children) {
					if (null != defaultValue) throw Error(formatProdErrorMessage(92));
					if (isArrayImpl(children)) {
						if (1 < children.length) throw Error(formatProdErrorMessage(93));
						children = children[0];
					}
					defaultValue = children;
				}
				defaultValue ??= "";
				value = defaultValue;
			}
			defaultValue = getToStringValue(value);
			element.defaultValue = defaultValue;
			children = element.textContent;
			children === defaultValue && "" !== children && null !== children && (element.value = children);
			track(element);
		}
		function setTextContent(node, text) {
			if (text) {
				var firstChild = node.firstChild;
				if (firstChild && firstChild === node.lastChild && 3 === firstChild.nodeType) {
					firstChild.nodeValue = text;
					return;
				}
			}
			node.textContent = text;
		}
		var unitlessNumbers = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
		function setValueForStyle(style, styleName, value) {
			var isCustomProperty = 0 === styleName.indexOf("--");
			null == value || "boolean" === typeof value || "" === value ? isCustomProperty ? style.setProperty(styleName, "") : "float" === styleName ? style.cssFloat = "" : style[styleName] = "" : isCustomProperty ? style.setProperty(styleName, value) : "number" !== typeof value || 0 === value || unitlessNumbers.has(styleName) ? "float" === styleName ? style.cssFloat = value : style[styleName] = ("" + value).trim() : style[styleName] = value + "px";
		}
		function setValueForStyles(node, styles, prevStyles) {
			if (null != styles && "object" !== typeof styles) throw Error(formatProdErrorMessage(62));
			node = node.style;
			if (null != prevStyles) {
				for (var styleName in prevStyles) !prevStyles.hasOwnProperty(styleName) || null != styles && styles.hasOwnProperty(styleName) || (0 === styleName.indexOf("--") ? node.setProperty(styleName, "") : "float" === styleName ? node.cssFloat = "" : node[styleName] = "", viewTransitionMutationContext = !0);
				for (var styleName$16 in styles) styleName = styles[styleName$16], styles.hasOwnProperty(styleName$16) && prevStyles[styleName$16] !== styleName && (setValueForStyle(node, styleName$16, styleName), viewTransitionMutationContext = !0);
			} else for (var styleName$17 in styles) styles.hasOwnProperty(styleName$17) && setValueForStyle(node, styleName$17, styles[styleName$17]);
		}
		function isCustomElement(tagName) {
			if (-1 === tagName.indexOf("-")) return !1;
			switch (tagName) {
				case "annotation-xml":
				case "color-profile":
				case "font-face":
				case "font-face-src":
				case "font-face-uri":
				case "font-face-format":
				case "font-face-name":
				case "missing-glyph": return !1;
				default: return !0;
			}
		}
		var aliases = /* @__PURE__ */ new Map([
			["acceptCharset", "accept-charset"],
			["htmlFor", "for"],
			["httpEquiv", "http-equiv"],
			["crossOrigin", "crossorigin"],
			["accentHeight", "accent-height"],
			["alignmentBaseline", "alignment-baseline"],
			["arabicForm", "arabic-form"],
			["baselineShift", "baseline-shift"],
			["capHeight", "cap-height"],
			["clipPath", "clip-path"],
			["clipRule", "clip-rule"],
			["colorInterpolation", "color-interpolation"],
			["colorInterpolationFilters", "color-interpolation-filters"],
			["colorProfile", "color-profile"],
			["colorRendering", "color-rendering"],
			["dominantBaseline", "dominant-baseline"],
			["enableBackground", "enable-background"],
			["fillOpacity", "fill-opacity"],
			["fillRule", "fill-rule"],
			["floodColor", "flood-color"],
			["floodOpacity", "flood-opacity"],
			["fontFamily", "font-family"],
			["fontSize", "font-size"],
			["fontSizeAdjust", "font-size-adjust"],
			["fontStretch", "font-stretch"],
			["fontStyle", "font-style"],
			["fontVariant", "font-variant"],
			["fontWeight", "font-weight"],
			["glyphName", "glyph-name"],
			["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
			["glyphOrientationVertical", "glyph-orientation-vertical"],
			["horizAdvX", "horiz-adv-x"],
			["horizOriginX", "horiz-origin-x"],
			["imageRendering", "image-rendering"],
			["letterSpacing", "letter-spacing"],
			["lightingColor", "lighting-color"],
			["markerEnd", "marker-end"],
			["markerMid", "marker-mid"],
			["markerStart", "marker-start"],
			["maskType", "mask-type"],
			["overlinePosition", "overline-position"],
			["overlineThickness", "overline-thickness"],
			["paintOrder", "paint-order"],
			["panose-1", "panose-1"],
			["pointerEvents", "pointer-events"],
			["renderingIntent", "rendering-intent"],
			["shapeRendering", "shape-rendering"],
			["stopColor", "stop-color"],
			["stopOpacity", "stop-opacity"],
			["strikethroughPosition", "strikethrough-position"],
			["strikethroughThickness", "strikethrough-thickness"],
			["strokeDasharray", "stroke-dasharray"],
			["strokeDashoffset", "stroke-dashoffset"],
			["strokeLinecap", "stroke-linecap"],
			["strokeLinejoin", "stroke-linejoin"],
			["strokeMiterlimit", "stroke-miterlimit"],
			["strokeOpacity", "stroke-opacity"],
			["strokeWidth", "stroke-width"],
			["textAnchor", "text-anchor"],
			["textDecoration", "text-decoration"],
			["textRendering", "text-rendering"],
			["transformOrigin", "transform-origin"],
			["underlinePosition", "underline-position"],
			["underlineThickness", "underline-thickness"],
			["unicodeBidi", "unicode-bidi"],
			["unicodeRange", "unicode-range"],
			["unitsPerEm", "units-per-em"],
			["vAlphabetic", "v-alphabetic"],
			["vHanging", "v-hanging"],
			["vIdeographic", "v-ideographic"],
			["vMathematical", "v-mathematical"],
			["vectorEffect", "vector-effect"],
			["vertAdvY", "vert-adv-y"],
			["vertOriginX", "vert-origin-x"],
			["vertOriginY", "vert-origin-y"],
			["wordSpacing", "word-spacing"],
			["writingMode", "writing-mode"],
			["xmlnsXlink", "xmlns:xlink"],
			["xHeight", "x-height"]
		]);
		var isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
		function sanitizeURL(url) {
			return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
		}
		function noop$1() {}
		var currentReplayingEvent = null;
		function getEventTarget(nativeEvent) {
			nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
			nativeEvent.correspondingUseElement && (nativeEvent = nativeEvent.correspondingUseElement);
			return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
		}
		var restoreTarget = null;
		var restoreQueue = null;
		function restoreStateOfTarget(target) {
			var internalInstance = getInstanceFromNode(target);
			if (internalInstance && (target = internalInstance.stateNode)) {
				var props = target[internalPropsKey] || null;
				a: switch (target = internalInstance.stateNode, internalInstance.type) {
					case "input":
						updateInput(target, props.value, props.defaultValue, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name);
						internalInstance = props.name;
						if ("radio" === props.type && null != internalInstance) {
							for (props = target; props.parentNode;) props = props.parentNode;
							props = props.querySelectorAll("input[name=\"" + escapeSelectorAttributeValueInsideDoubleQuotes("" + internalInstance) + "\"][type=\"radio\"]");
							for (internalInstance = 0; internalInstance < props.length; internalInstance++) {
								var otherNode = props[internalInstance];
								if (otherNode !== target && otherNode.form === target.form) {
									var otherProps = otherNode[internalPropsKey] || null;
									if (!otherProps) throw Error(formatProdErrorMessage(90));
									updateInput(otherNode, otherProps.value, otherProps.defaultValue, otherProps.defaultValue, otherProps.checked, otherProps.defaultChecked, otherProps.type, otherProps.name);
								}
							}
							for (internalInstance = 0; internalInstance < props.length; internalInstance++) otherNode = props[internalInstance], otherNode.form === target.form && updateValueIfChanged(otherNode);
						}
						break a;
					case "textarea":
						updateTextarea(target, props.value, props.defaultValue);
						break a;
					case "select": internalInstance = props.value, null != internalInstance && updateOptions(target, !!props.multiple, internalInstance, !1);
				}
			}
		}
		var isInsideEventHandler = !1;
		function batchedUpdates$1(fn, a, b) {
			if (isInsideEventHandler) return fn(a, b);
			isInsideEventHandler = !0;
			try {
				return fn(a);
			} finally {
				if (isInsideEventHandler = !1, null !== restoreTarget || null !== restoreQueue) {
					if (flushSyncWork$1(), restoreTarget && (a = restoreTarget, fn = restoreQueue, restoreQueue = restoreTarget = null, restoreStateOfTarget(a), fn)) for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
				}
			}
		}
		function getListener(inst, registrationName) {
			var stateNode = inst.stateNode;
			if (null === stateNode) return null;
			var props = stateNode[internalPropsKey] || null;
			if (null === props) return null;
			stateNode = props[registrationName];
			a: switch (registrationName) {
				case "onClick":
				case "onClickCapture":
				case "onDoubleClick":
				case "onDoubleClickCapture":
				case "onMouseDown":
				case "onMouseDownCapture":
				case "onMouseMove":
				case "onMouseMoveCapture":
				case "onMouseUp":
				case "onMouseUpCapture":
				case "onMouseEnter":
					(props = !props.disabled) || (inst = inst.type, props = !("button" === inst || "input" === inst || "select" === inst || "textarea" === inst));
					inst = !props;
					break a;
				default: inst = !1;
			}
			if (inst) return null;
			if (stateNode && "function" !== typeof stateNode) throw Error(formatProdErrorMessage(231, registrationName, typeof stateNode));
			return stateNode;
		}
		var canUseDOM = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement);
		var passiveBrowserEventsSupported = !1;
		if (canUseDOM) try {
			var options = {};
			Object.defineProperty(options, "passive", { get: function() {
				passiveBrowserEventsSupported = !0;
			} });
			window.addEventListener("test", options, options);
			window.removeEventListener("test", options, options);
		} catch (e) {
			passiveBrowserEventsSupported = !1;
		}
		var root = null;
		var startText = null;
		var fallbackText = null;
		function getData() {
			if (fallbackText) return fallbackText;
			var start, startValue = startText, startLength = startValue.length, end, endValue = "value" in root ? root.value : root.textContent, endLength = endValue.length;
			for (start = 0; start < startLength && startValue[start] === endValue[start]; start++);
			var minEnd = startLength - start;
			for (end = 1; end <= minEnd && startValue[startLength - end] === endValue[endLength - end]; end++);
			return fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0);
		}
		function getEventCharCode(nativeEvent) {
			var keyCode = nativeEvent.keyCode;
			"charCode" in nativeEvent ? (nativeEvent = nativeEvent.charCode, 0 === nativeEvent && 13 === keyCode && (nativeEvent = 13)) : nativeEvent = keyCode;
			10 === nativeEvent && (nativeEvent = 13);
			return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
		}
		function functionThatReturnsTrue() {
			return !0;
		}
		function functionThatReturnsFalse() {
			return !1;
		}
		function createSyntheticEvent(Interface) {
			function SyntheticBaseEvent(reactName, reactEventType, targetInst, nativeEvent, nativeEventTarget) {
				this._reactName = reactName;
				this._targetInst = targetInst;
				this.type = reactEventType;
				this.nativeEvent = nativeEvent;
				this.target = nativeEventTarget;
				this.currentTarget = null;
				for (var propName in Interface) Interface.hasOwnProperty(propName) && (reactName = Interface[propName], this[propName] = reactName ? reactName(nativeEvent) : nativeEvent[propName]);
				this.isDefaultPrevented = (null != nativeEvent.defaultPrevented ? nativeEvent.defaultPrevented : !1 === nativeEvent.returnValue) ? functionThatReturnsTrue : functionThatReturnsFalse;
				this.isPropagationStopped = functionThatReturnsFalse;
				return this;
			}
			assign(SyntheticBaseEvent.prototype, {
				preventDefault: function() {
					this.defaultPrevented = !0;
					var event = this.nativeEvent;
					event && (event.preventDefault ? event.preventDefault() : "unknown" !== typeof event.returnValue && (event.returnValue = !1), this.isDefaultPrevented = functionThatReturnsTrue);
				},
				stopPropagation: function() {
					var event = this.nativeEvent;
					event && (event.stopPropagation ? event.stopPropagation() : "unknown" !== typeof event.cancelBubble && (event.cancelBubble = !0), this.isPropagationStopped = functionThatReturnsTrue);
				},
				persist: function() {},
				isPersistent: functionThatReturnsTrue
			});
			return SyntheticBaseEvent;
		}
		var EventInterface = {
			eventPhase: 0,
			bubbles: 0,
			cancelable: 0,
			timeStamp: function(event) {
				return event.timeStamp || Date.now();
			},
			defaultPrevented: 0,
			isTrusted: 0
		};
		var SyntheticEvent = createSyntheticEvent(EventInterface);
		var UIEventInterface = assign({}, EventInterface, {
			view: 0,
			detail: 0
		});
		var SyntheticUIEvent = createSyntheticEvent(UIEventInterface);
		var lastMovementX;
		var lastMovementY;
		var lastMouseEvent;
		var MouseEventInterface = assign({}, UIEventInterface, {
			screenX: 0,
			screenY: 0,
			clientX: 0,
			clientY: 0,
			pageX: 0,
			pageY: 0,
			ctrlKey: 0,
			shiftKey: 0,
			altKey: 0,
			metaKey: 0,
			getModifierState: getEventModifierState,
			button: 0,
			buttons: 0,
			relatedTarget: function(event) {
				return void 0 === event.relatedTarget ? event.fromElement === event.srcElement ? event.toElement : event.fromElement : event.relatedTarget;
			},
			movementX: function(event) {
				if ("movementX" in event) return event.movementX;
				event !== lastMouseEvent && (lastMouseEvent && "mousemove" === event.type ? (lastMovementX = event.screenX - lastMouseEvent.screenX, lastMovementY = event.screenY - lastMouseEvent.screenY) : lastMovementY = lastMovementX = 0, lastMouseEvent = event);
				return lastMovementX;
			},
			movementY: function(event) {
				return "movementY" in event ? event.movementY : lastMovementY;
			}
		});
		var SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface);
		var SyntheticDragEvent = createSyntheticEvent(assign({}, MouseEventInterface, { dataTransfer: 0 }));
		var SyntheticFocusEvent = createSyntheticEvent(assign({}, UIEventInterface, { relatedTarget: 0 }));
		var SyntheticAnimationEvent = createSyntheticEvent(assign({}, EventInterface, {
			animationName: 0,
			elapsedTime: 0,
			pseudoElement: 0
		}));
		var SyntheticClipboardEvent = createSyntheticEvent(assign({}, EventInterface, { clipboardData: function(event) {
			return "clipboardData" in event ? event.clipboardData : window.clipboardData;
		} }));
		var SyntheticCompositionEvent = createSyntheticEvent(assign({}, EventInterface, { data: 0 }));
		var normalizeKey = {
			Esc: "Escape",
			Spacebar: " ",
			Left: "ArrowLeft",
			Up: "ArrowUp",
			Right: "ArrowRight",
			Down: "ArrowDown",
			Del: "Delete",
			Win: "OS",
			Menu: "ContextMenu",
			Apps: "ContextMenu",
			Scroll: "ScrollLock",
			MozPrintableKey: "Unidentified"
		};
		var translateToKey = {
			8: "Backspace",
			9: "Tab",
			12: "Clear",
			13: "Enter",
			16: "Shift",
			17: "Control",
			18: "Alt",
			19: "Pause",
			20: "CapsLock",
			27: "Escape",
			32: " ",
			33: "PageUp",
			34: "PageDown",
			35: "End",
			36: "Home",
			37: "ArrowLeft",
			38: "ArrowUp",
			39: "ArrowRight",
			40: "ArrowDown",
			45: "Insert",
			46: "Delete",
			112: "F1",
			113: "F2",
			114: "F3",
			115: "F4",
			116: "F5",
			117: "F6",
			118: "F7",
			119: "F8",
			120: "F9",
			121: "F10",
			122: "F11",
			123: "F12",
			144: "NumLock",
			145: "ScrollLock",
			224: "Meta"
		};
		var modifierKeyToProp = {
			Alt: "altKey",
			Control: "ctrlKey",
			Meta: "metaKey",
			Shift: "shiftKey"
		};
		function modifierStateGetter(keyArg) {
			var nativeEvent = this.nativeEvent;
			return nativeEvent.getModifierState ? nativeEvent.getModifierState(keyArg) : (keyArg = modifierKeyToProp[keyArg]) ? !!nativeEvent[keyArg] : !1;
		}
		function getEventModifierState() {
			return modifierStateGetter;
		}
		var SyntheticKeyboardEvent = createSyntheticEvent(assign({}, UIEventInterface, {
			key: function(nativeEvent) {
				if (nativeEvent.key) {
					var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
					if ("Unidentified" !== key) return key;
				}
				return "keypress" === nativeEvent.type ? (nativeEvent = getEventCharCode(nativeEvent), 13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent)) : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type ? translateToKey[nativeEvent.keyCode] || "Unidentified" : "";
			},
			code: 0,
			location: 0,
			ctrlKey: 0,
			shiftKey: 0,
			altKey: 0,
			metaKey: 0,
			repeat: 0,
			locale: 0,
			getModifierState: getEventModifierState,
			charCode: function(event) {
				return "keypress" === event.type ? getEventCharCode(event) : 0;
			},
			keyCode: function(event) {
				return "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
			},
			which: function(event) {
				return "keypress" === event.type ? getEventCharCode(event) : "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
			}
		}));
		var SyntheticPointerEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
			pointerId: 0,
			width: 0,
			height: 0,
			pressure: 0,
			tangentialPressure: 0,
			tiltX: 0,
			tiltY: 0,
			twist: 0,
			pointerType: 0,
			isPrimary: 0
		}));
		var SyntheticSubmitEvent = createSyntheticEvent(assign({}, EventInterface, { submitter: 0 }));
		var SyntheticTouchEvent = createSyntheticEvent(assign({}, UIEventInterface, {
			touches: 0,
			targetTouches: 0,
			changedTouches: 0,
			altKey: 0,
			metaKey: 0,
			ctrlKey: 0,
			shiftKey: 0,
			getModifierState: getEventModifierState
		}));
		var SyntheticTransitionEvent = createSyntheticEvent(assign({}, EventInterface, {
			propertyName: 0,
			elapsedTime: 0,
			pseudoElement: 0
		}));
		var SyntheticWheelEvent = createSyntheticEvent(assign({}, MouseEventInterface, {
			deltaX: function(event) {
				return "deltaX" in event ? event.deltaX : "wheelDeltaX" in event ? -event.wheelDeltaX : 0;
			},
			deltaY: function(event) {
				return "deltaY" in event ? event.deltaY : "wheelDeltaY" in event ? -event.wheelDeltaY : "wheelDelta" in event ? -event.wheelDelta : 0;
			},
			deltaZ: 0,
			deltaMode: 0
		}));
		var SyntheticToggleEvent = createSyntheticEvent(assign({}, EventInterface, {
			newState: 0,
			oldState: 0,
			source: 0
		}));
		var END_KEYCODES = [
			9,
			13,
			27,
			32
		];
		var canUseCompositionEvent = canUseDOM && "CompositionEvent" in window;
		var documentMode = null;
		canUseDOM && "documentMode" in document && (documentMode = document.documentMode);
		var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode;
		var useFallbackCompositionData = canUseDOM && (!canUseCompositionEvent || documentMode && 8 < documentMode && 11 >= documentMode);
		var SPACEBAR_CHAR = String.fromCharCode(32);
		var hasSpaceKeypress = !1;
		function isFallbackCompositionEnd(domEventName, nativeEvent) {
			switch (domEventName) {
				case "keyup": return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
				case "keydown": return 229 !== nativeEvent.keyCode;
				case "keypress":
				case "mousedown":
				case "focusout": return !0;
				default: return !1;
			}
		}
		function getDataFromCustomEvent(nativeEvent) {
			nativeEvent = nativeEvent.detail;
			return "object" === typeof nativeEvent && "data" in nativeEvent ? nativeEvent.data : null;
		}
		var isComposing = !1;
		function getNativeBeforeInputChars(domEventName, nativeEvent) {
			switch (domEventName) {
				case "compositionend": return getDataFromCustomEvent(nativeEvent);
				case "keypress":
					if (32 !== nativeEvent.which) return null;
					hasSpaceKeypress = !0;
					return SPACEBAR_CHAR;
				case "textInput": return domEventName = nativeEvent.data, domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName;
				default: return null;
			}
		}
		function getFallbackBeforeInputChars(domEventName, nativeEvent) {
			if (isComposing) return "compositionend" === domEventName || !canUseCompositionEvent && isFallbackCompositionEnd(domEventName, nativeEvent) ? (domEventName = getData(), fallbackText = startText = root = null, isComposing = !1, domEventName) : null;
			switch (domEventName) {
				case "paste": return null;
				case "keypress":
					if (!(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) || nativeEvent.ctrlKey && nativeEvent.altKey) {
						if (nativeEvent.char && 1 < nativeEvent.char.length) return nativeEvent.char;
						if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
					}
					return null;
				case "compositionend": return useFallbackCompositionData && "ko" !== nativeEvent.locale ? null : nativeEvent.data;
				default: return null;
			}
		}
		var supportedInputTypes = {
			color: !0,
			date: !0,
			datetime: !0,
			"datetime-local": !0,
			email: !0,
			month: !0,
			number: !0,
			password: !0,
			range: !0,
			search: !0,
			tel: !0,
			text: !0,
			time: !0,
			url: !0,
			week: !0
		};
		function isTextInputElement(elem) {
			var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
			return "input" === nodeName ? !!supportedInputTypes[elem.type] : "textarea" === nodeName ? !0 : !1;
		}
		function createAndAccumulateChangeEvent(dispatchQueue, inst, nativeEvent, target) {
			restoreTarget ? restoreQueue ? restoreQueue.push(target) : restoreQueue = [target] : restoreTarget = target;
			inst = accumulateTwoPhaseListeners(inst, "onChange");
			0 < inst.length && (nativeEvent = new SyntheticEvent("onChange", "change", null, nativeEvent, target), dispatchQueue.push({
				event: nativeEvent,
				listeners: inst
			}));
		}
		var activeElement$1 = null;
		var activeElementInst$1 = null;
		function runEventInBatch(dispatchQueue) {
			processDispatchQueue(dispatchQueue, 0);
		}
		function getInstIfValueChanged(targetInst) {
			if (updateValueIfChanged(getNodeFromInstance(targetInst))) return targetInst;
		}
		function getTargetInstForChangeEvent(domEventName, targetInst) {
			if ("change" === domEventName) return targetInst;
		}
		var isInputEventSupported = !1;
		if (canUseDOM) {
			var JSCompiler_inline_result$jscomp$318;
			if (canUseDOM) {
				var isSupported$jscomp$inline_474 = "oninput" in document;
				if (!isSupported$jscomp$inline_474) {
					var element$jscomp$inline_475 = document.createElement("div");
					element$jscomp$inline_475.setAttribute("oninput", "return;");
					isSupported$jscomp$inline_474 = "function" === typeof element$jscomp$inline_475.oninput;
				}
				JSCompiler_inline_result$jscomp$318 = isSupported$jscomp$inline_474;
			} else JSCompiler_inline_result$jscomp$318 = !1;
			isInputEventSupported = JSCompiler_inline_result$jscomp$318 && (!document.documentMode || 9 < document.documentMode);
		}
		function stopWatchingForValueChange() {
			activeElement$1 && (activeElement$1.detachEvent("onpropertychange", handlePropertyChange), activeElementInst$1 = activeElement$1 = null);
		}
		function handlePropertyChange(nativeEvent) {
			if ("value" === nativeEvent.propertyName && getInstIfValueChanged(activeElementInst$1)) {
				var dispatchQueue = [];
				createAndAccumulateChangeEvent(dispatchQueue, activeElementInst$1, nativeEvent, getEventTarget(nativeEvent));
				batchedUpdates$1(runEventInBatch, dispatchQueue);
			}
		}
		function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
			"focusin" === domEventName ? (stopWatchingForValueChange(), activeElement$1 = target, activeElementInst$1 = targetInst, activeElement$1.attachEvent("onpropertychange", handlePropertyChange)) : "focusout" === domEventName && stopWatchingForValueChange();
		}
		function getTargetInstForInputEventPolyfill(domEventName) {
			if ("selectionchange" === domEventName || "keyup" === domEventName || "keydown" === domEventName) return getInstIfValueChanged(activeElementInst$1);
		}
		function getTargetInstForClickEvent(domEventName, targetInst) {
			if ("click" === domEventName) return getInstIfValueChanged(targetInst);
		}
		function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
			if ("input" === domEventName || "change" === domEventName) return getInstIfValueChanged(targetInst);
		}
		function is(x, y) {
			return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
		}
		var objectIs = "function" === typeof Object.is ? Object.is : is;
		function shallowEqual(objA, objB) {
			if (objectIs(objA, objB)) return !0;
			if ("object" !== typeof objA || null === objA || "object" !== typeof objB || null === objB) return !1;
			var keysA = Object.keys(objA), keysB = Object.keys(objB);
			if (keysA.length !== keysB.length) return !1;
			for (keysB = 0; keysB < keysA.length; keysB++) {
				var currentKey = keysA[keysB];
				if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey])) return !1;
			}
			return !0;
		}
		function getActiveElement(doc) {
			doc = doc || ("undefined" !== typeof document ? document : void 0);
			if ("undefined" === typeof doc) return null;
			try {
				return doc.activeElement || doc.body;
			} catch (e$20) {
				return doc.body;
			}
		}
		function getLeafNode(node) {
			for (; node && node.firstChild;) node = node.firstChild;
			return node;
		}
		function getNodeForCharacterOffset(root, offset) {
			var node = getLeafNode(root);
			root = 0;
			for (var nodeEnd; node;) {
				if (3 === node.nodeType) {
					nodeEnd = root + node.textContent.length;
					if (root <= offset && nodeEnd >= offset) return {
						node,
						offset: offset - root
					};
					root = nodeEnd;
				}
				a: {
					for (; node;) {
						if (node.nextSibling) {
							node = node.nextSibling;
							break a;
						}
						node = node.parentNode;
					}
					node = void 0;
				}
				node = getLeafNode(node);
			}
		}
		function containsNode(outerNode, innerNode) {
			return outerNode && innerNode ? outerNode === innerNode ? !0 : outerNode && 3 === outerNode.nodeType ? !1 : innerNode && 3 === innerNode.nodeType ? containsNode(outerNode, innerNode.parentNode) : "contains" in outerNode ? outerNode.contains(innerNode) : outerNode.compareDocumentPosition ? !!(outerNode.compareDocumentPosition(innerNode) & 16) : !1 : !1;
		}
		function getActiveElementDeep(containerInfo) {
			containerInfo = null != containerInfo && null != containerInfo.ownerDocument && null != containerInfo.ownerDocument.defaultView ? containerInfo.ownerDocument.defaultView : window;
			for (var element = getActiveElement(containerInfo.document); element instanceof containerInfo.HTMLIFrameElement;) {
				try {
					var JSCompiler_inline_result = "string" === typeof element.contentWindow.location.href;
				} catch (err) {
					JSCompiler_inline_result = !1;
				}
				if (JSCompiler_inline_result) containerInfo = element.contentWindow;
				else break;
				element = getActiveElement(containerInfo.document);
			}
			return element;
		}
		function hasSelectionCapabilities(elem) {
			var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
			return nodeName && ("input" === nodeName && ("text" === elem.type || "search" === elem.type || "tel" === elem.type || "url" === elem.type || "password" === elem.type) || "textarea" === nodeName || "true" === elem.contentEditable);
		}
		var skipSelectionChangeEvent = canUseDOM && "documentMode" in document && 11 >= document.documentMode;
		var activeElement = null;
		var activeElementInst = null;
		var lastSelection = null;
		var mouseDown = !1;
		function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
			var doc = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget.document : 9 === nativeEventTarget.nodeType ? nativeEventTarget : nativeEventTarget.ownerDocument;
			mouseDown || null == activeElement || activeElement !== getActiveElement(doc) || (doc = activeElement, "selectionStart" in doc && hasSelectionCapabilities(doc) ? doc = {
				start: doc.selectionStart,
				end: doc.selectionEnd
			} : (doc = (doc.ownerDocument && doc.ownerDocument.defaultView || window).getSelection(), doc = {
				anchorNode: doc.anchorNode,
				anchorOffset: doc.anchorOffset,
				focusNode: doc.focusNode,
				focusOffset: doc.focusOffset
			}), lastSelection && shallowEqual(lastSelection, doc) || (lastSelection = doc, doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect"), 0 < doc.length && (nativeEvent = new SyntheticEvent("onSelect", "select", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
				event: nativeEvent,
				listeners: doc
			}), nativeEvent.target = activeElement)));
		}
		function makePrefixMap(styleProp, eventName) {
			var prefixes = {};
			prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
			prefixes["Webkit" + styleProp] = "webkit" + eventName;
			prefixes["Moz" + styleProp] = "moz" + eventName;
			return prefixes;
		}
		var vendorPrefixes = {
			animationend: makePrefixMap("Animation", "AnimationEnd"),
			animationiteration: makePrefixMap("Animation", "AnimationIteration"),
			animationstart: makePrefixMap("Animation", "AnimationStart"),
			transitionrun: makePrefixMap("Transition", "TransitionRun"),
			transitionstart: makePrefixMap("Transition", "TransitionStart"),
			transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
			transitionend: makePrefixMap("Transition", "TransitionEnd")
		};
		var prefixedEventNames = {};
		var style = {};
		canUseDOM && (style = document.createElement("div").style, "AnimationEvent" in window || (delete vendorPrefixes.animationend.animation, delete vendorPrefixes.animationiteration.animation, delete vendorPrefixes.animationstart.animation), "TransitionEvent" in window || delete vendorPrefixes.transitionend.transition);
		function getVendorPrefixedEventName(eventName) {
			if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
			if (!vendorPrefixes[eventName]) return eventName;
			var prefixMap = vendorPrefixes[eventName], styleProp;
			for (styleProp in prefixMap) if (prefixMap.hasOwnProperty(styleProp) && styleProp in style) return prefixedEventNames[eventName] = prefixMap[styleProp];
			return eventName;
		}
		var ANIMATION_END = getVendorPrefixedEventName("animationend");
		var ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration");
		var ANIMATION_START = getVendorPrefixedEventName("animationstart");
		var TRANSITION_RUN = getVendorPrefixedEventName("transitionrun");
		var TRANSITION_START = getVendorPrefixedEventName("transitionstart");
		var TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel");
		var TRANSITION_END = getVendorPrefixedEventName("transitionend");
		var topLevelEventsToReactNames = /* @__PURE__ */ new Map();
		var simpleEventPluginEvents = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
		simpleEventPluginEvents.push("scrollEnd");
		function registerSimpleEvent(domEventName, reactName) {
			topLevelEventsToReactNames.set(domEventName, reactName);
			registerTwoPhaseEvent(reactName, [domEventName]);
		}
		var globalClientIdCounter$1 = 0;
		function getViewTransitionName(props, instance) {
			if (null != props.name && "auto" !== props.name) return props.name;
			if (null !== instance.autoName) return instance.autoName;
			props = pendingEffectsRoot.identifierPrefix;
			var globalClientId = globalClientIdCounter$1++;
			props = "_" + props + "t_" + globalClientId.toString(32) + "_";
			return instance.autoName = props;
		}
		function getClassNameByType(classByType) {
			if (null == classByType || "string" === typeof classByType) return classByType;
			var className = null, activeTypes = pendingTransitionTypes;
			if (null !== activeTypes) for (var i = 0; i < activeTypes.length; i++) {
				var match = classByType[activeTypes[i]];
				if (null != match) {
					if ("none" === match) return "none";
					className = null == className ? match : className + (" " + match);
				}
			}
			return null == className ? classByType.default : className;
		}
		function getViewTransitionClassName(defaultClass, eventClass) {
			defaultClass = getClassNameByType(defaultClass);
			eventClass = getClassNameByType(eventClass);
			return null == eventClass ? "auto" === defaultClass ? null : defaultClass : "auto" === eventClass ? null : eventClass;
		}
		var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
			if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
				var event = new window.ErrorEvent("error", {
					bubbles: !0,
					cancelable: !0,
					message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
					error
				});
				if (!window.dispatchEvent(event)) return;
			} else if ("object" === typeof process && "function" === typeof process.emit) {
				process.emit("uncaughtException", error);
				return;
			}
			console.error(error);
		};
		var concurrentQueues = [];
		var concurrentQueuesIndex = 0;
		var concurrentlyUpdatedLanes = 0;
		function finishQueueingConcurrentUpdates() {
			for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0; i < endIndex;) {
				var fiber = concurrentQueues[i];
				concurrentQueues[i++] = null;
				var queue = concurrentQueues[i];
				concurrentQueues[i++] = null;
				var update = concurrentQueues[i];
				concurrentQueues[i++] = null;
				var lane = concurrentQueues[i];
				concurrentQueues[i++] = null;
				if (null !== queue && null !== update) {
					var pending = queue.pending;
					null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
					queue.pending = update;
				}
				0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
			}
		}
		function enqueueUpdate$1(fiber, queue, update, lane) {
			concurrentQueues[concurrentQueuesIndex++] = fiber;
			concurrentQueues[concurrentQueuesIndex++] = queue;
			concurrentQueues[concurrentQueuesIndex++] = update;
			concurrentQueues[concurrentQueuesIndex++] = lane;
			concurrentlyUpdatedLanes |= lane;
			fiber.lanes |= lane;
			fiber = fiber.alternate;
			null !== fiber && (fiber.lanes |= lane);
		}
		function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
			enqueueUpdate$1(fiber, queue, update, lane);
			return getRootForUpdatedFiber(fiber);
		}
		function enqueueConcurrentRenderForLane(fiber, lane) {
			enqueueUpdate$1(fiber, null, null, lane);
			return getRootForUpdatedFiber(fiber);
		}
		function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
			sourceFiber.lanes |= lane;
			var alternate = sourceFiber.alternate;
			null !== alternate && (alternate.lanes |= lane);
			for (var isHidden = !1, parent = sourceFiber.return; null !== parent;) parent.childLanes |= lane, alternate = parent.alternate, null !== alternate && (alternate.childLanes |= lane), 22 === parent.tag && (sourceFiber = parent.stateNode, null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = !0)), sourceFiber = parent, parent = parent.return;
			return 3 === sourceFiber.tag ? (parent = sourceFiber.stateNode, isHidden && null !== update && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], null === alternate ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
		}
		function getRootForUpdatedFiber(sourceFiber) {
			if (50 < nestedUpdateCount) throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
			for (var parent = sourceFiber.return; null !== parent;) sourceFiber = parent, parent = sourceFiber.return;
			return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
		}
		var emptyContextObject = {};
		function FiberNode(tag, pendingProps, key, mode) {
			this.tag = tag;
			this.key = key;
			this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
			this.index = 0;
			this.refCleanup = this.ref = null;
			this.pendingProps = pendingProps;
			this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
			this.mode = mode;
			this.subtreeFlags = this.flags = 0;
			this.deletions = null;
			this.childLanes = this.lanes = 0;
			this.alternate = null;
		}
		function createFiberImplClass(tag, pendingProps, key, mode) {
			return new FiberNode(tag, pendingProps, key, mode);
		}
		function shouldConstruct(Component) {
			Component = Component.prototype;
			return !(!Component || !Component.isReactComponent);
		}
		function createWorkInProgress(current, pendingProps) {
			var workInProgress = current.alternate;
			null === workInProgress ? (workInProgress = createFiberImplClass(current.tag, pendingProps, current.key, current.mode), workInProgress.elementType = current.elementType, workInProgress.type = current.type, workInProgress.stateNode = current.stateNode, workInProgress.alternate = current, current.alternate = workInProgress) : (workInProgress.pendingProps = pendingProps, workInProgress.type = current.type, workInProgress.flags = 0, workInProgress.subtreeFlags = 0, workInProgress.deletions = null);
			workInProgress.flags = current.flags & 0x47f00000;
			workInProgress.childLanes = current.childLanes;
			workInProgress.lanes = current.lanes;
			workInProgress.child = current.child;
			workInProgress.memoizedProps = current.memoizedProps;
			workInProgress.memoizedState = current.memoizedState;
			workInProgress.updateQueue = current.updateQueue;
			pendingProps = current.dependencies;
			workInProgress.dependencies = null === pendingProps ? null : {
				lanes: pendingProps.lanes,
				firstContext: pendingProps.firstContext
			};
			workInProgress.sibling = current.sibling;
			workInProgress.index = current.index;
			workInProgress.ref = current.ref;
			workInProgress.refCleanup = current.refCleanup;
			return workInProgress;
		}
		function resetWorkInProgress(workInProgress, renderLanes) {
			workInProgress.flags &= 0x47f00002;
			var current = workInProgress.alternate;
			null === current ? (workInProgress.childLanes = 0, workInProgress.lanes = renderLanes, workInProgress.child = null, workInProgress.subtreeFlags = 0, workInProgress.memoizedProps = null, workInProgress.memoizedState = null, workInProgress.updateQueue = null, workInProgress.dependencies = null, workInProgress.stateNode = null) : (workInProgress.childLanes = current.childLanes, workInProgress.lanes = current.lanes, workInProgress.child = current.child, workInProgress.subtreeFlags = 0, workInProgress.deletions = null, workInProgress.memoizedProps = current.memoizedProps, workInProgress.memoizedState = current.memoizedState, workInProgress.updateQueue = current.updateQueue, workInProgress.type = current.type, renderLanes = current.dependencies, workInProgress.dependencies = null === renderLanes ? null : {
				lanes: renderLanes.lanes,
				firstContext: renderLanes.firstContext
			});
			return workInProgress;
		}
		function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode, lanes) {
			var fiberTag = 0;
			owner = type;
			if ("function" === typeof owner) shouldConstruct(owner) && (fiberTag = 1);
			else if ("string" === typeof owner) fiberTag = isHostHoistableType(type, pendingProps, contextStackCursor.current) ? 26 : "html" === type || "head" === type || "body" === type ? 27 : 5;
			else a: switch (owner) {
				case REACT_ACTIVITY_TYPE: return type = createFiberImplClass(31, pendingProps, key, mode), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
				case REACT_FRAGMENT_TYPE: return createFiberFromFragment(pendingProps.children, mode, lanes, key);
				case REACT_STRICT_MODE_TYPE:
					fiberTag = 8;
					mode |= 24;
					break;
				case REACT_PROFILER_TYPE: return type = createFiberImplClass(12, pendingProps, key, mode | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
				case REACT_SUSPENSE_TYPE: return type = createFiberImplClass(13, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
				case REACT_SUSPENSE_LIST_TYPE: return type = createFiberImplClass(19, pendingProps, key, mode), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
				case REACT_LEGACY_HIDDEN_TYPE:
				case REACT_VIEW_TRANSITION_TYPE: return type = mode | 32, type = createFiberImplClass(30, pendingProps, key, type), type.elementType = REACT_VIEW_TRANSITION_TYPE, type.lanes = lanes, type.stateNode = {
					autoName: null,
					paired: null,
					clones: null,
					ref: null
				}, type;
				default:
					if ("object" === typeof owner && null !== owner) switch (owner.$$typeof) {
						case REACT_CONTEXT_TYPE:
							fiberTag = 10;
							break a;
						case REACT_CONSUMER_TYPE:
							fiberTag = 9;
							break a;
						case REACT_FORWARD_REF_TYPE:
							fiberTag = 11;
							break a;
						case REACT_MEMO_TYPE:
							fiberTag = 14;
							break a;
						case REACT_LAZY_TYPE:
							fiberTag = 16;
							owner = null;
							break a;
					}
					fiberTag = 29;
					pendingProps = Error(formatProdErrorMessage(130, null === type ? "null" : typeof type, ""));
					owner = null;
			}
			key = createFiberImplClass(fiberTag, pendingProps, key, mode);
			key.elementType = type;
			key.type = owner;
			key.lanes = lanes;
			return key;
		}
		function createFiberFromFragment(elements, mode, lanes, key) {
			elements = createFiberImplClass(7, elements, key, mode);
			elements.lanes = lanes;
			return elements;
		}
		function createFiberFromText(content, mode, lanes) {
			content = createFiberImplClass(6, content, null, mode);
			content.lanes = lanes;
			return content;
		}
		function createFiberFromDehydratedFragment(dehydratedNode) {
			var fiber = createFiberImplClass(18, null, null, 0);
			fiber.stateNode = dehydratedNode;
			return fiber;
		}
		function createFiberFromPortal(portal, mode, lanes) {
			mode = createFiberImplClass(4, null !== portal.children ? portal.children : [], portal.key, mode);
			mode.lanes = lanes;
			mode.stateNode = {
				containerInfo: portal.containerInfo,
				pendingChildren: null,
				implementation: portal.implementation
			};
			return mode;
		}
		var CapturedStacks = /* @__PURE__ */ new WeakMap();
		function createCapturedValueAtFiber(value, source) {
			if ("object" === typeof value && null !== value) {
				var existing = CapturedStacks.get(value);
				if (void 0 !== existing) return existing;
				source = {
					value,
					source,
					stack: getStackByFiberInDevAndProd(source)
				};
				CapturedStacks.set(value, source);
				return source;
			}
			return {
				value,
				source,
				stack: getStackByFiberInDevAndProd(source)
			};
		}
		var forkStack = [];
		var forkStackIndex = 0;
		var treeForkProvider = null;
		var treeForkCount = 0;
		var idStack = [];
		var idStackIndex = 0;
		var treeContextProvider = null;
		var treeContextId = 1;
		var treeContextOverflow = "";
		function pushTreeFork(workInProgress, totalChildren) {
			forkStack[forkStackIndex++] = treeForkCount;
			forkStack[forkStackIndex++] = treeForkProvider;
			treeForkProvider = workInProgress;
			treeForkCount = totalChildren;
		}
		function pushTreeId(workInProgress, totalChildren, index) {
			idStack[idStackIndex++] = treeContextId;
			idStack[idStackIndex++] = treeContextOverflow;
			idStack[idStackIndex++] = treeContextProvider;
			treeContextProvider = workInProgress;
			var baseIdWithLeadingBit = treeContextId;
			workInProgress = treeContextOverflow;
			var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
			baseIdWithLeadingBit &= ~(1 << baseLength);
			index += 1;
			var length = 32 - clz32(totalChildren) + baseLength;
			if (30 < length) {
				var numberOfOverflowBits = baseLength - baseLength % 5;
				length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
				baseIdWithLeadingBit >>= numberOfOverflowBits;
				baseLength -= numberOfOverflowBits;
				treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index << baseLength | baseIdWithLeadingBit;
				treeContextOverflow = length + workInProgress;
			} else treeContextId = 1 << length | index << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress;
		}
		function pushMaterializedTreeId(workInProgress) {
			null !== workInProgress.return && (pushTreeFork(workInProgress, 1), pushTreeId(workInProgress, 1, 0));
		}
		function popTreeContext(workInProgress) {
			for (; workInProgress === treeForkProvider;) treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
			for (; workInProgress === treeContextProvider;) treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
		}
		function restoreSuspendedTreeContext(workInProgress, suspendedContext) {
			idStack[idStackIndex++] = treeContextId;
			idStack[idStackIndex++] = treeContextOverflow;
			idStack[idStackIndex++] = treeContextProvider;
			treeContextId = suspendedContext.id;
			treeContextOverflow = suspendedContext.overflow;
			treeContextProvider = workInProgress;
		}
		var hydrationParentFiber = null;
		var nextHydratableInstance = null;
		var isHydrating = !1;
		var hydrationErrors = null;
		var rootOrSingletonContext = !1;
		var HydrationMismatchException = Error(formatProdErrorMessage(519));
		function throwOnHydrationMismatch(fiber) {
			queueHydrationError(createCapturedValueAtFiber(Error(formatProdErrorMessage(418, 1 < arguments.length && void 0 !== arguments[1] && arguments[1] ? "text" : "HTML", "")), fiber));
			throw HydrationMismatchException;
		}
		function prepareToHydrateHostInstance(fiber) {
			var instance = fiber.stateNode, type = fiber.type, props = fiber.memoizedProps;
			instance[internalInstanceKey] = fiber;
			instance[internalPropsKey] = props;
			switch (type) {
				case "dialog":
					listenToNonDelegatedEvent("cancel", instance);
					listenToNonDelegatedEvent("close", instance);
					break;
				case "iframe":
				case "object":
				case "embed":
					listenToNonDelegatedEvent("load", instance);
					break;
				case "video":
				case "audio":
					for (type = 0; type < mediaEventTypes.length; type++) listenToNonDelegatedEvent(mediaEventTypes[type], instance);
					break;
				case "source":
					listenToNonDelegatedEvent("error", instance);
					break;
				case "img":
				case "image":
				case "link":
					listenToNonDelegatedEvent("error", instance);
					listenToNonDelegatedEvent("load", instance);
					break;
				case "details":
					listenToNonDelegatedEvent("toggle", instance);
					break;
				case "input":
					listenToNonDelegatedEvent("invalid", instance);
					initInput(instance, props.value, props.defaultValue, props.checked, props.defaultChecked, props.type, props.name, !0);
					break;
				case "select":
					listenToNonDelegatedEvent("invalid", instance);
					break;
				case "textarea": listenToNonDelegatedEvent("invalid", instance), initTextarea(instance, props.value, props.defaultValue, props.children);
			}
			type = props.children;
			"string" !== typeof type && "number" !== typeof type && "bigint" !== typeof type || instance.textContent === "" + type || !0 === props.suppressHydrationWarning || checkForUnmatchedText(instance.textContent, type) ? (null != props.popover && (listenToNonDelegatedEvent("beforetoggle", instance), listenToNonDelegatedEvent("toggle", instance)), null != props.onScroll && listenToNonDelegatedEvent("scroll", instance), null != props.onScrollEnd && listenToNonDelegatedEvent("scrollend", instance), null != props.onClick && (instance.onclick = noop$1), instance = !0) : instance = !1;
			instance || throwOnHydrationMismatch(fiber, !0);
		}
		function popToNextHostParent(fiber) {
			for (hydrationParentFiber = fiber.return; hydrationParentFiber;) switch (hydrationParentFiber.tag) {
				case 5:
				case 31:
				case 13:
					rootOrSingletonContext = !1;
					return;
				case 27:
				case 3:
					rootOrSingletonContext = !0;
					return;
				default: hydrationParentFiber = hydrationParentFiber.return;
			}
		}
		function popHydrationState(fiber) {
			if (fiber !== hydrationParentFiber) return !1;
			if (!isHydrating) return popToNextHostParent(fiber), isHydrating = !0, !1;
			var tag = fiber.tag, JSCompiler_temp;
			if (JSCompiler_temp = 3 !== tag && 27 !== tag) {
				if (JSCompiler_temp = 5 === tag) JSCompiler_temp = fiber.type, JSCompiler_temp = !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) || shouldSetTextContent(fiber.type, fiber.memoizedProps);
				JSCompiler_temp = !JSCompiler_temp;
			}
			JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
			popToNextHostParent(fiber);
			if (13 === tag) {
				fiber = fiber.memoizedState;
				fiber = null !== fiber ? fiber.dehydrated : null;
				if (!fiber) throw Error(formatProdErrorMessage(317));
				nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
			} else if (31 === tag) {
				fiber = fiber.memoizedState;
				fiber = null !== fiber ? fiber.dehydrated : null;
				if (!fiber) throw Error(formatProdErrorMessage(317));
				nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
			} else 27 === tag ? (tag = nextHydratableInstance, isSingletonScope(fiber.type) ? (fiber = previousHydratableOnEnteringScopedSingleton, previousHydratableOnEnteringScopedSingleton = null, nextHydratableInstance = fiber) : nextHydratableInstance = tag) : nextHydratableInstance = hydrationParentFiber ? getNextHydratable(fiber.stateNode.nextSibling) : null;
			return !0;
		}
		function resetHydrationState() {
			nextHydratableInstance = hydrationParentFiber = null;
			isHydrating = !1;
		}
		function upgradeHydrationErrorsToRecoverable() {
			var queuedErrors = hydrationErrors;
			null !== queuedErrors && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, queuedErrors), hydrationErrors = null);
			return queuedErrors;
		}
		function queueHydrationError(error) {
			null === hydrationErrors ? hydrationErrors = [error] : hydrationErrors.push(error);
		}
		var valueCursor = createCursor(null);
		var currentlyRenderingFiber$1 = null;
		var lastContextDependency = null;
		function pushProvider(providerFiber, context, nextValue) {
			push(valueCursor, context._currentValue);
			context._currentValue = nextValue;
		}
		function popProvider(context) {
			context._currentValue = valueCursor.current;
			pop(valueCursor);
		}
		function scheduleContextWorkOnParentPath(parent, renderLanes, propagationRoot) {
			for (; null !== parent;) {
				var alternate = parent.alternate;
				(parent.childLanes & renderLanes) !== renderLanes ? (parent.childLanes |= renderLanes, null !== alternate && (alternate.childLanes |= renderLanes)) : null !== alternate && (alternate.childLanes & renderLanes) !== renderLanes && (alternate.childLanes |= renderLanes);
				if (parent === propagationRoot) break;
				parent = parent.return;
			}
		}
		function propagateContextChanges(workInProgress, contexts, renderLanes, forcePropagateEntireTree) {
			var fiber = workInProgress.child;
			null !== fiber && (fiber.return = workInProgress);
			for (; null !== fiber;) {
				var list = fiber.dependencies;
				if (null !== list) {
					var nextFiber = fiber.child;
					list = list.firstContext;
					a: for (; null !== list;) {
						var dependency = list;
						list = fiber;
						for (var i = 0; i < contexts.length; i++) if (dependency.context === contexts[i]) {
							list.lanes |= renderLanes;
							dependency = list.alternate;
							null !== dependency && (dependency.lanes |= renderLanes);
							scheduleContextWorkOnParentPath(list.return, renderLanes, workInProgress);
							forcePropagateEntireTree || (nextFiber = null);
							break a;
						}
						list = dependency.next;
					}
				} else if (18 === fiber.tag) {
					nextFiber = fiber.return;
					if (null === nextFiber) throw Error(formatProdErrorMessage(341));
					nextFiber.lanes |= renderLanes;
					list = nextFiber.alternate;
					null !== list && (list.lanes |= renderLanes);
					scheduleContextWorkOnParentPath(nextFiber, renderLanes, workInProgress);
					nextFiber = null;
				} else 13 === fiber.tag && null !== fiber.memoizedState && null === fiber.memoizedState.dehydrated ? (fiber.lanes |= renderLanes, nextFiber = fiber.alternate, null !== nextFiber && (nextFiber.lanes |= renderLanes), scheduleContextWorkOnParentPath(fiber.return, renderLanes, workInProgress), nextFiber = fiber.child, nextFiber = null !== nextFiber ? nextFiber.sibling : null) : nextFiber = fiber.child;
				if (null !== nextFiber) nextFiber.return = fiber;
				else for (nextFiber = fiber; null !== nextFiber;) {
					if (nextFiber === workInProgress) {
						nextFiber = null;
						break;
					}
					fiber = nextFiber.sibling;
					if (null !== fiber) {
						fiber.return = nextFiber.return;
						nextFiber = fiber;
						break;
					}
					nextFiber = nextFiber.return;
				}
				fiber = nextFiber;
			}
		}
		function propagateParentContextChanges(current, workInProgress, renderLanes, forcePropagateEntireTree) {
			current = null;
			for (var parent = workInProgress, isInsidePropagationBailout = !1; null !== parent;) {
				if (!isInsidePropagationBailout) {
					if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = !0;
					else if (0 !== (parent.flags & 262144)) break;
				}
				if (10 === parent.tag) {
					var currentParent = parent.alternate;
					if (null === currentParent) throw Error(formatProdErrorMessage(387));
					currentParent = currentParent.memoizedProps;
					if (null !== currentParent) {
						var context = parent.type;
						objectIs(parent.pendingProps.value, currentParent.value) || (null !== current ? current.push(context) : current = [context]);
					}
				} else if (parent === hostTransitionProviderCursor.current) {
					currentParent = parent.alternate;
					if (null === currentParent) throw Error(formatProdErrorMessage(387));
					currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (null !== current ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
				}
				parent = parent.return;
			}
			null !== current && propagateContextChanges(workInProgress, current, renderLanes, forcePropagateEntireTree);
			workInProgress.flags |= 262144;
			return null !== current;
		}
		function checkIfContextChanged(currentDependencies) {
			for (currentDependencies = currentDependencies.firstContext; null !== currentDependencies;) {
				if (!objectIs(currentDependencies.context._currentValue, currentDependencies.memoizedValue)) return !0;
				currentDependencies = currentDependencies.next;
			}
			return !1;
		}
		function prepareToReadContext(workInProgress) {
			currentlyRenderingFiber$1 = workInProgress;
			lastContextDependency = null;
			workInProgress = workInProgress.dependencies;
			null !== workInProgress && (workInProgress.firstContext = null);
		}
		function readContext(context) {
			return readContextForConsumer(currentlyRenderingFiber$1, context);
		}
		function readContextDuringReconciliation(consumer, context) {
			null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
			return readContextForConsumer(consumer, context);
		}
		function readContextForConsumer(consumer, context) {
			var value = context._currentValue;
			context = {
				context,
				memoizedValue: value,
				next: null
			};
			if (null === lastContextDependency) {
				if (null === consumer) throw Error(formatProdErrorMessage(308));
				lastContextDependency = context;
				consumer.dependencies = {
					lanes: 0,
					firstContext: context
				};
				consumer.flags |= 524288;
			} else lastContextDependency = lastContextDependency.next = context;
			return value;
		}
		var AbortControllerLocal = "undefined" !== typeof AbortController ? AbortController : function() {
			var listeners = [], signal = this.signal = {
				aborted: !1,
				addEventListener: function(type, listener) {
					listeners.push(listener);
				}
			};
			this.abort = function() {
				signal.aborted = !0;
				listeners.forEach(function(listener) {
					return listener();
				});
			};
		};
		var scheduleCallback$2 = Scheduler.unstable_scheduleCallback;
		var NormalPriority = Scheduler.unstable_NormalPriority;
		var CacheContext = {
			$$typeof: REACT_CONTEXT_TYPE,
			Consumer: null,
			Provider: null,
			_currentValue: null,
			_currentValue2: null,
			_threadCount: 0
		};
		function createCache() {
			return {
				controller: new AbortControllerLocal(),
				data: /* @__PURE__ */ new Map(),
				refCount: 0
			};
		}
		function releaseCache(cache) {
			cache.refCount--;
			0 === cache.refCount && scheduleCallback$2(NormalPriority, function() {
				cache.controller.abort();
			});
		}
		function queueTransitionTypes(root, transitionTypes) {
			if (0 !== (root.pendingLanes & 4194048)) {
				var queued = root.transitionTypes;
				null === queued && (queued = root.transitionTypes = []);
				for (root = 0; root < transitionTypes.length; root++) {
					var transitionType = transitionTypes[root];
					-1 === queued.indexOf(transitionType) && queued.push(transitionType);
				}
			}
		}
		var entangledTransitionTypes = null;
		function claimQueuedTransitionTypes(root) {
			var claimed = root.transitionTypes;
			root.transitionTypes = null;
			return claimed;
		}
		var currentEntangledListeners = null;
		var currentEntangledPendingCount = 0;
		var currentEntangledLane = 0;
		var currentEntangledActionThenable = null;
		function entangleAsyncAction(transition, thenable) {
			if (null === currentEntangledListeners) {
				var entangledListeners = currentEntangledListeners = [];
				currentEntangledPendingCount = 0;
				currentEntangledLane = requestTransitionLane();
				currentEntangledActionThenable = {
					status: "pending",
					value: void 0,
					then: function(resolve) {
						entangledListeners.push(resolve);
					}
				};
			}
			currentEntangledPendingCount++;
			thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
			return thenable;
		}
		function pingEngtangledActionScope() {
			if (0 === --currentEntangledPendingCount && (entangledTransitionTypes = null, null !== currentEntangledListeners)) {
				null !== currentEntangledActionThenable && (currentEntangledActionThenable.status = "fulfilled");
				var listeners = currentEntangledListeners;
				currentEntangledListeners = null;
				currentEntangledLane = 0;
				currentEntangledActionThenable = null;
				for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
			}
		}
		function chainThenableValue(thenable, result) {
			var listeners = [], thenableWithOverride = {
				status: "pending",
				value: null,
				reason: null,
				then: function(resolve) {
					listeners.push(resolve);
				}
			};
			thenable.then(function() {
				thenableWithOverride.status = "fulfilled";
				thenableWithOverride.value = result;
				for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
			}, function(error) {
				thenableWithOverride.status = "rejected";
				thenableWithOverride.reason = error;
				for (error = 0; error < listeners.length; error++) (0, listeners[error])(void 0);
			});
			return thenableWithOverride;
		}
		var prevOnStartTransitionFinish = ReactSharedInternals.S;
		ReactSharedInternals.S = function(transition, returnValue) {
			globalMostRecentTransitionTime = now();
			"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && entangleAsyncAction(transition, returnValue);
			if (null !== entangledTransitionTypes) for (var root$28 = firstScheduledRoot; null !== root$28;) queueTransitionTypes(root$28, entangledTransitionTypes), root$28 = root$28.next;
			root$28 = transition.types;
			if (null !== root$28) {
				for (var root$29 = firstScheduledRoot; null !== root$29;) queueTransitionTypes(root$29, root$28), root$29 = root$29.next;
				if (0 !== currentEntangledLane) {
					root$29 = entangledTransitionTypes;
					null === root$29 && (root$29 = entangledTransitionTypes = []);
					for (var i = 0; i < root$28.length; i++) {
						var transitionType = root$28[i];
						-1 === root$29.indexOf(transitionType) && root$29.push(transitionType);
					}
				}
			}
			null !== prevOnStartTransitionFinish && prevOnStartTransitionFinish(transition, returnValue);
		};
		var resumedCache = createCursor(null);
		function peekCacheFromPool() {
			var cacheResumedFromPreviousRender = resumedCache.current;
			return null !== cacheResumedFromPreviousRender ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
		}
		function pushTransition(offscreenWorkInProgress, prevCachePool) {
			null === prevCachePool ? push(resumedCache, resumedCache.current) : push(resumedCache, prevCachePool.pool);
		}
		function getSuspendedCache() {
			var cacheFromPool = peekCacheFromPool();
			return null === cacheFromPool ? null : {
				parent: CacheContext._currentValue,
				pool: cacheFromPool
			};
		}
		var SuspenseException = Error(formatProdErrorMessage(460));
		var SuspenseyCommitException = Error(formatProdErrorMessage(474));
		var SuspenseActionException = Error(formatProdErrorMessage(542));
		var noopSuspenseyCommitThenable = { then: function() {} };
		function isThenableResolved(thenable) {
			thenable = thenable.status;
			return "fulfilled" === thenable || "rejected" === thenable;
		}
		function trackUsedThenable(thenableState, thenable, index) {
			index = thenableState[index];
			void 0 === index ? thenableState.push(thenable) : index !== thenable && (thenable.then(noop$1, noop$1), thenable = index);
			switch (thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected":
					thenableState = thenable.reason;
					checkIfUseWrappedInAsyncCatch(thenableState);
					if (void 0 === thenableState && !("reason" in thenable)) throw Error(formatProdErrorMessage(600));
					throw thenableState;
				default:
					if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
					else {
						thenableState = workInProgressRoot;
						if (null !== thenableState && 100 < thenableState.shellSuspendCounter) throw Error(formatProdErrorMessage(482));
						thenableState = thenable;
						thenableState.status = "pending";
						thenableState.then(function(fulfilledValue) {
							if ("pending" === thenable.status) {
								var fulfilledThenable = thenable;
								fulfilledThenable.status = "fulfilled";
								fulfilledThenable.value = fulfilledValue;
							}
						}, function(error) {
							if ("pending" === thenable.status) {
								var rejectedThenable = thenable;
								rejectedThenable.status = "rejected";
								rejectedThenable.reason = error;
							}
						});
					}
					switch (thenable.status) {
						case "fulfilled": return thenable.value;
						case "rejected": throw thenableState = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState), thenableState;
					}
					suspendedThenable = thenable;
					throw SuspenseException;
			}
		}
		function resolveLazy(lazyType) {
			try {
				return (0, lazyType._init)(lazyType._payload);
			} catch (x) {
				if (null !== x && "object" === typeof x && "function" === typeof x.then) throw suspendedThenable = x, SuspenseException;
				throw x;
			}
		}
		var suspendedThenable = null;
		function getSuspendedThenable() {
			if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
			var thenable = suspendedThenable;
			suspendedThenable = null;
			return thenable;
		}
		function checkIfUseWrappedInAsyncCatch(rejectedReason) {
			if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException) throw Error(formatProdErrorMessage(483));
		}
		var thenableState$1 = null;
		var thenableIndexCounter$1 = 0;
		function unwrapThenable(thenable) {
			var index = thenableIndexCounter$1;
			thenableIndexCounter$1 += 1;
			null === thenableState$1 && (thenableState$1 = []);
			return trackUsedThenable(thenableState$1, thenable, index);
		}
		function coerceRef(workInProgress, element) {
			element = element.props.ref;
			workInProgress.ref = void 0 !== element ? element : null;
		}
		function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
			if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE) throw Error(formatProdErrorMessage(525));
			returnFiber = Object.prototype.toString.call(newChild);
			throw Error(formatProdErrorMessage(31, "[object Object]" === returnFiber ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber));
		}
		function createChildReconciler(shouldTrackSideEffects) {
			function deleteChild(returnFiber, childToDelete) {
				if (shouldTrackSideEffects) {
					var deletions = returnFiber.deletions;
					null === deletions ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
				}
			}
			function deleteRemainingChildren(returnFiber, currentFirstChild) {
				if (!shouldTrackSideEffects) return null;
				for (; null !== currentFirstChild;) deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
				return null;
			}
			function mapRemainingChildren(currentFirstChild) {
				for (var existingChildren = /* @__PURE__ */ new Map(); null !== currentFirstChild;) null === currentFirstChild.key ? existingChildren.set(currentFirstChild.index, currentFirstChild) : existingChildren.set(currentFirstChild.key, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
				return existingChildren;
			}
			function useFiber(fiber, pendingProps) {
				fiber = createWorkInProgress(fiber, pendingProps);
				fiber.index = 0;
				fiber.sibling = null;
				return fiber;
			}
			function placeChild(newFiber, lastPlacedIndex, newIndex) {
				newFiber.index = newIndex;
				if (!shouldTrackSideEffects) return newFiber.flags |= 1048576, lastPlacedIndex;
				newIndex = newFiber.alternate;
				if (null !== newIndex) return newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 2, lastPlacedIndex) : newIndex;
				newFiber.flags |= 0x8000002;
				return lastPlacedIndex;
			}
			function placeSingleChild(newFiber) {
				shouldTrackSideEffects && null === newFiber.alternate && (newFiber.flags |= 0x8000002);
				return newFiber;
			}
			function updateTextNode(returnFiber, current, textContent, lanes) {
				if (null === current || 6 !== current.tag) return current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current;
				current = useFiber(current, textContent);
				current.return = returnFiber;
				return current;
			}
			function updateElement(returnFiber, current, element, lanes) {
				var elementType = element.type;
				if (elementType === REACT_FRAGMENT_TYPE) return returnFiber = updateFragment(returnFiber, current, element.props.children, lanes, element.key), coerceRef(returnFiber, element), returnFiber;
				if (null !== current && (current.elementType === elementType || "object" === typeof elementType && null !== elementType && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type)) return current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current;
				current = createFiberFromTypeAndProps(element.type, element.key, element.props, null, returnFiber.mode, lanes);
				coerceRef(current, element);
				current.return = returnFiber;
				return current;
			}
			function updatePortal(returnFiber, current, portal, lanes) {
				if (null === current || 4 !== current.tag || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation) return current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current;
				current = useFiber(current, portal.children || []);
				current.return = returnFiber;
				return current;
			}
			function updateFragment(returnFiber, current, fragment, lanes, key) {
				if (null === current || 7 !== current.tag) return current = createFiberFromFragment(fragment, returnFiber.mode, lanes, key), current.return = returnFiber, current;
				current = useFiber(current, fragment);
				current.return = returnFiber;
				return current;
			}
			function createChild(returnFiber, newChild, lanes) {
				if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return newChild = createFiberFromText("" + newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
				if ("object" === typeof newChild && null !== newChild) {
					switch (newChild.$$typeof) {
						case REACT_ELEMENT_TYPE: return lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
						case REACT_PORTAL_TYPE: return newChild = createFiberFromPortal(newChild, returnFiber.mode, lanes), newChild.return = returnFiber, newChild;
						case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
					}
					if (isArrayImpl(newChild) || getIteratorFn(newChild)) return newChild = createFiberFromFragment(newChild, returnFiber.mode, lanes, null), newChild.return = returnFiber, newChild;
					if ("function" === typeof newChild.then) return createChild(returnFiber, unwrapThenable(newChild), lanes);
					if (newChild.$$typeof === REACT_CONTEXT_TYPE) return createChild(returnFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
					throwOnInvalidObjectTypeImpl(returnFiber, newChild);
				}
				return null;
			}
			function updateSlot(returnFiber, oldFiber, newChild, lanes) {
				var key = null !== oldFiber ? oldFiber.key : null;
				if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return null !== key ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
				if ("object" === typeof newChild && null !== newChild) {
					switch (newChild.$$typeof) {
						case REACT_ELEMENT_TYPE: return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
						case REACT_PORTAL_TYPE: return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
						case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
					}
					if (isArrayImpl(newChild) || getIteratorFn(newChild)) return null !== key ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
					if ("function" === typeof newChild.then) return updateSlot(returnFiber, oldFiber, unwrapThenable(newChild), lanes);
					if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateSlot(returnFiber, oldFiber, readContextDuringReconciliation(returnFiber, newChild), lanes);
					throwOnInvalidObjectTypeImpl(returnFiber, newChild);
				}
				return null;
			}
			function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
				if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild) return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
				if ("object" === typeof newChild && null !== newChild) {
					switch (newChild.$$typeof) {
						case REACT_ELEMENT_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
						case REACT_PORTAL_TYPE: return existingChildren = existingChildren.get(null === newChild.key ? newIdx : newChild.key) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
						case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes);
					}
					if (isArrayImpl(newChild) || getIteratorFn(newChild)) return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
					if ("function" === typeof newChild.then) return updateFromMap(existingChildren, returnFiber, newIdx, unwrapThenable(newChild), lanes);
					if (newChild.$$typeof === REACT_CONTEXT_TYPE) return updateFromMap(existingChildren, returnFiber, newIdx, readContextDuringReconciliation(returnFiber, newChild), lanes);
					throwOnInvalidObjectTypeImpl(returnFiber, newChild);
				}
				return null;
			}
			function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
				for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null; null !== oldFiber && newIdx < newChildren.length; newIdx++) {
					oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
					var newFiber = updateSlot(returnFiber, oldFiber, newChildren[newIdx], lanes);
					if (null === newFiber) {
						null === oldFiber && (oldFiber = nextOldFiber);
						break;
					}
					shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
					currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
					null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
					previousNewFiber = newFiber;
					oldFiber = nextOldFiber;
				}
				if (newIdx === newChildren.length) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
				if (null === oldFiber) {
					for (; newIdx < newChildren.length; newIdx++) oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), null !== oldFiber && (currentFirstChild = placeChild(oldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
					isHydrating && pushTreeFork(returnFiber, newIdx);
					return resultingFirstChild;
				}
				for (oldFiber = mapRemainingChildren(oldFiber); newIdx < newChildren.length; newIdx++) nextOldFiber = updateFromMap(oldFiber, returnFiber, newIdx, newChildren[newIdx], lanes), null !== nextOldFiber && (shouldTrackSideEffects && (newFiber = nextOldFiber.alternate, null !== newFiber && oldFiber.delete(null === newFiber.key ? newIdx : newFiber.key)), currentFirstChild = placeChild(nextOldFiber, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
				shouldTrackSideEffects && oldFiber.forEach(function(child) {
					return deleteChild(returnFiber, child);
				});
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
				if (null == newChildren) throw Error(formatProdErrorMessage(151));
				for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next(); null !== oldFiber && !step.done; newIdx++, step = newChildren.next()) {
					oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
					var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
					if (null === newFiber) {
						null === oldFiber && (oldFiber = nextOldFiber);
						break;
					}
					shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
					currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
					null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
					previousNewFiber = newFiber;
					oldFiber = nextOldFiber;
				}
				if (step.done) return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
				if (null === oldFiber) {
					for (; !step.done; newIdx++, step = newChildren.next()) step = createChild(returnFiber, step.value, lanes), null !== step && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
					isHydrating && pushTreeFork(returnFiber, newIdx);
					return resultingFirstChild;
				}
				for (oldFiber = mapRemainingChildren(oldFiber); !step.done; newIdx++, step = newChildren.next()) step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), null !== step && (shouldTrackSideEffects && (nextOldFiber = step.alternate, null !== nextOldFiber && oldFiber.delete(null === nextOldFiber.key ? newIdx : nextOldFiber.key)), currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
				shouldTrackSideEffects && oldFiber.forEach(function(child) {
					return deleteChild(returnFiber, child);
				});
				isHydrating && pushTreeFork(returnFiber, newIdx);
				return resultingFirstChild;
			}
			function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
				"object" === typeof newChild && null !== newChild && newChild.type === REACT_FRAGMENT_TYPE && null === newChild.key && void 0 === newChild.props.ref && (newChild = newChild.props.children);
				if ("object" === typeof newChild && null !== newChild) {
					switch (newChild.$$typeof) {
						case REACT_ELEMENT_TYPE:
							a: {
								for (var key = newChild.key; null !== currentFirstChild;) {
									if (currentFirstChild.key === key) {
										key = newChild.type;
										if (key === REACT_FRAGMENT_TYPE) {
											if (7 === currentFirstChild.tag) {
												deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
												lanes = useFiber(currentFirstChild, newChild.props.children);
												coerceRef(lanes, newChild);
												lanes.return = returnFiber;
												returnFiber = lanes;
												break a;
											}
										} else if (currentFirstChild.elementType === key || "object" === typeof key && null !== key && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
											deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
											lanes = useFiber(currentFirstChild, newChild.props);
											coerceRef(lanes, newChild);
											lanes.return = returnFiber;
											returnFiber = lanes;
											break a;
										}
										deleteRemainingChildren(returnFiber, currentFirstChild);
										break;
									} else deleteChild(returnFiber, currentFirstChild);
									currentFirstChild = currentFirstChild.sibling;
								}
								newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(newChild.props.children, returnFiber.mode, lanes, newChild.key), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(newChild.type, newChild.key, newChild.props, null, returnFiber.mode, lanes), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
							}
							return placeSingleChild(returnFiber);
						case REACT_PORTAL_TYPE:
							a: {
								for (key = newChild.key; null !== currentFirstChild;) {
									if (currentFirstChild.key === key) if (4 === currentFirstChild.tag && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
										deleteRemainingChildren(returnFiber, currentFirstChild.sibling);
										lanes = useFiber(currentFirstChild, newChild.children || []);
										lanes.return = returnFiber;
										returnFiber = lanes;
										break a;
									} else {
										deleteRemainingChildren(returnFiber, currentFirstChild);
										break;
									}
									else deleteChild(returnFiber, currentFirstChild);
									currentFirstChild = currentFirstChild.sibling;
								}
								lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
								lanes.return = returnFiber;
								returnFiber = lanes;
							}
							return placeSingleChild(returnFiber);
						case REACT_LAZY_TYPE: return newChild = resolveLazy(newChild), reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
					}
					if (isArrayImpl(newChild)) return reconcileChildrenArray(returnFiber, currentFirstChild, newChild, lanes);
					if (getIteratorFn(newChild)) {
						key = getIteratorFn(newChild);
						if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
						newChild = key.call(newChild);
						return reconcileChildrenIterator(returnFiber, currentFirstChild, newChild, lanes);
					}
					if ("function" === typeof newChild.then) return reconcileChildFibersImpl(returnFiber, currentFirstChild, unwrapThenable(newChild), lanes);
					if (newChild.$$typeof === REACT_CONTEXT_TYPE) return reconcileChildFibersImpl(returnFiber, currentFirstChild, readContextDuringReconciliation(returnFiber, newChild), lanes);
					throwOnInvalidObjectTypeImpl(returnFiber, newChild);
				}
				return "string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild ? (newChild = "" + newChild, null !== currentFirstChild && 6 === currentFirstChild.tag ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
			}
			return function(returnFiber, currentFirstChild, newChild, lanes) {
				try {
					thenableIndexCounter$1 = 0;
					var firstChildFiber = reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes);
					thenableState$1 = null;
					return firstChildFiber;
				} catch (x) {
					if (x === SuspenseException || x === SuspenseActionException) throw x;
					var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
					fiber.lanes = lanes;
					fiber.return = returnFiber;
					return fiber;
				}
			};
		}
		var reconcileChildFibers = createChildReconciler(!0);
		var mountChildFibers = createChildReconciler(!1);
		var hasForceUpdate = !1;
		function initializeUpdateQueue(fiber) {
			fiber.updateQueue = {
				baseState: fiber.memoizedState,
				firstBaseUpdate: null,
				lastBaseUpdate: null,
				shared: {
					pending: null,
					lanes: 0,
					hiddenCallbacks: null
				},
				callbacks: null
			};
		}
		function cloneUpdateQueue(current, workInProgress) {
			current = current.updateQueue;
			workInProgress.updateQueue === current && (workInProgress.updateQueue = {
				baseState: current.baseState,
				firstBaseUpdate: current.firstBaseUpdate,
				lastBaseUpdate: current.lastBaseUpdate,
				shared: current.shared,
				callbacks: null
			});
		}
		function createUpdate(lane) {
			return {
				lane,
				tag: 0,
				payload: null,
				callback: null,
				next: null
			};
		}
		function enqueueUpdate(fiber, update, lane) {
			var updateQueue = fiber.updateQueue;
			if (null === updateQueue) return null;
			updateQueue = updateQueue.shared;
			if (0 !== (executionContext & 2)) {
				var pending = updateQueue.pending;
				null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
				updateQueue.pending = update;
				update = getRootForUpdatedFiber(fiber);
				markUpdateLaneFromFiberToRoot(fiber, null, lane);
				return update;
			}
			enqueueUpdate$1(fiber, updateQueue, update, lane);
			return getRootForUpdatedFiber(fiber);
		}
		function entangleTransitions(root, fiber, lane) {
			fiber = fiber.updateQueue;
			if (null !== fiber && (fiber = fiber.shared, 0 !== (lane & 4194048))) {
				var queueLanes = fiber.lanes;
				queueLanes &= root.pendingLanes;
				lane |= queueLanes;
				fiber.lanes = lane;
				markRootEntangled(root, lane);
			}
		}
		function enqueueCapturedUpdate(workInProgress, capturedUpdate) {
			var queue = workInProgress.updateQueue, current = workInProgress.alternate;
			if (null !== current && (current = current.updateQueue, queue === current)) {
				var newFirst = null, newLast = null;
				queue = queue.firstBaseUpdate;
				if (null !== queue) {
					do {
						var clone = {
							lane: queue.lane,
							tag: queue.tag,
							payload: queue.payload,
							callback: null,
							next: null
						};
						null === newLast ? newFirst = newLast = clone : newLast = newLast.next = clone;
						queue = queue.next;
					} while (null !== queue);
					null === newLast ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
				} else newFirst = newLast = capturedUpdate;
				queue = {
					baseState: current.baseState,
					firstBaseUpdate: newFirst,
					lastBaseUpdate: newLast,
					shared: current.shared,
					callbacks: current.callbacks
				};
				workInProgress.updateQueue = queue;
				return;
			}
			workInProgress = queue.lastBaseUpdate;
			null === workInProgress ? queue.firstBaseUpdate = capturedUpdate : workInProgress.next = capturedUpdate;
			queue.lastBaseUpdate = capturedUpdate;
		}
		var didReadFromEntangledAsyncAction = !1;
		function suspendIfUpdateReadFromEntangledAsyncAction() {
			if (didReadFromEntangledAsyncAction) {
				var entangledActionThenable = currentEntangledActionThenable;
				if (null !== entangledActionThenable) throw entangledActionThenable;
			}
		}
		function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes) {
			didReadFromEntangledAsyncAction = !1;
			var queue = workInProgress$jscomp$0.updateQueue;
			hasForceUpdate = !1;
			var firstBaseUpdate = queue.firstBaseUpdate, lastBaseUpdate = queue.lastBaseUpdate, pendingQueue = queue.shared.pending;
			if (null !== pendingQueue) {
				queue.shared.pending = null;
				var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
				lastPendingUpdate.next = null;
				null === lastBaseUpdate ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate;
				lastBaseUpdate = lastPendingUpdate;
				var current = workInProgress$jscomp$0.alternate;
				null !== current && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (null === pendingQueue ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
			}
			if (null !== firstBaseUpdate) {
				var newState = queue.baseState;
				lastBaseUpdate = 0;
				current = firstPendingUpdate = lastPendingUpdate = null;
				pendingQueue = firstBaseUpdate;
				do {
					var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
					if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
						0 !== updateLane && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = !0);
						null !== current && (current = current.next = {
							lane: 0,
							tag: pendingQueue.tag,
							payload: pendingQueue.payload,
							callback: null,
							next: null
						});
						a: {
							var workInProgress = workInProgress$jscomp$0, update = pendingQueue;
							updateLane = props;
							var instance = instance$jscomp$0;
							switch (update.tag) {
								case 1:
									workInProgress = update.payload;
									if ("function" === typeof workInProgress) {
										newState = workInProgress.call(instance, newState, updateLane);
										break a;
									}
									newState = workInProgress;
									break a;
								case 3: workInProgress.flags = workInProgress.flags & -65537 | 128;
								case 0:
									workInProgress = update.payload;
									updateLane = "function" === typeof workInProgress ? workInProgress.call(instance, newState, updateLane) : workInProgress;
									if (null === updateLane || void 0 === updateLane) break a;
									newState = assign({}, newState, updateLane);
									break a;
								case 2: hasForceUpdate = !0;
							}
						}
						updateLane = pendingQueue.callback;
						null !== updateLane && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, null === isHiddenUpdate ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
					} else isHiddenUpdate = {
						lane: updateLane,
						tag: pendingQueue.tag,
						payload: pendingQueue.payload,
						callback: pendingQueue.callback,
						next: null
					}, null === current ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
					pendingQueue = pendingQueue.next;
					if (null === pendingQueue) if (pendingQueue = queue.shared.pending, null === pendingQueue) break;
					else isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
				} while (1);
				null === current && (lastPendingUpdate = newState);
				queue.baseState = lastPendingUpdate;
				queue.firstBaseUpdate = firstPendingUpdate;
				queue.lastBaseUpdate = current;
				null === firstBaseUpdate && (queue.shared.lanes = 0);
				workInProgressRootSkippedLanes |= lastBaseUpdate;
				workInProgress$jscomp$0.lanes = lastBaseUpdate;
				workInProgress$jscomp$0.memoizedState = newState;
			}
		}
		function callCallback(callback, context) {
			if ("function" !== typeof callback) throw Error(formatProdErrorMessage(191, callback));
			callback.call(context);
		}
		function commitCallbacks(updateQueue, context) {
			var callbacks = updateQueue.callbacks;
			if (null !== callbacks) for (updateQueue.callbacks = null, updateQueue = 0; updateQueue < callbacks.length; updateQueue++) callCallback(callbacks[updateQueue], context);
		}
		var currentTreeHiddenStackCursor = createCursor(null);
		var prevEntangledRenderLanesCursor = createCursor(0);
		function pushHiddenContext(fiber, context) {
			fiber = entangledRenderLanes;
			push(prevEntangledRenderLanesCursor, fiber);
			push(currentTreeHiddenStackCursor, context);
			entangledRenderLanes = fiber | context.baseLanes;
		}
		function reuseHiddenContextOnStack() {
			push(prevEntangledRenderLanesCursor, entangledRenderLanes);
			push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
		}
		function popHiddenContext() {
			entangledRenderLanes = prevEntangledRenderLanesCursor.current;
			pop(currentTreeHiddenStackCursor);
			pop(prevEntangledRenderLanesCursor);
		}
		var suspenseHandlerStackCursor = createCursor(null);
		var shellBoundary = null;
		function pushPrimaryTreeSuspenseHandler(handler) {
			var current = handler.alternate;
			push(suspenseStackCursor, suspenseStackCursor.current & 1);
			push(suspenseHandlerStackCursor, handler);
			null === shellBoundary && (null === current || null !== currentTreeHiddenStackCursor.current ? shellBoundary = handler : null !== current.memoizedState && (shellBoundary = handler));
		}
		function pushDehydratedActivitySuspenseHandler(fiber) {
			push(suspenseStackCursor, suspenseStackCursor.current);
			push(suspenseHandlerStackCursor, fiber);
			null === shellBoundary && (shellBoundary = fiber);
		}
		function pushOffscreenSuspenseHandler(fiber) {
			22 === fiber.tag ? (push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), null === shellBoundary && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack();
		}
		function reuseSuspenseHandlerOnStack() {
			push(suspenseStackCursor, suspenseStackCursor.current);
			push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
		}
		function popSuspenseHandler(fiber) {
			pop(suspenseHandlerStackCursor);
			shellBoundary === fiber && (shellBoundary = null);
			pop(suspenseStackCursor);
		}
		var suspenseStackCursor = createCursor(0);
		function pushSuspenseListContext(fiber, newContext) {
			push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
			push(suspenseStackCursor, newContext);
		}
		function popSuspenseListContext(fiber) {
			pop(suspenseStackCursor);
			pop(suspenseHandlerStackCursor);
			shellBoundary === fiber && (shellBoundary = null);
		}
		function findFirstSuspended(row) {
			for (var node = row; null !== node;) {
				if (13 === node.tag) {
					var state = node.memoizedState;
					if (null !== state && (state = state.dehydrated, null === state || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state))) return node;
				} else if (19 === node.tag && "independent" !== node.memoizedProps.revealOrder) {
					if (0 !== (node.flags & 128)) return node;
				} else if (null !== node.child) {
					node.child.return = node;
					node = node.child;
					continue;
				}
				if (node === row) break;
				for (; null === node.sibling;) {
					if (null === node.return || node.return === row) return null;
					node = node.return;
				}
				node.sibling.return = node.return;
				node = node.sibling;
			}
			return null;
		}
		var renderLanes = 0;
		var currentlyRenderingFiber = null;
		var currentHook = null;
		var workInProgressHook = null;
		var didScheduleRenderPhaseUpdate = !1;
		var didScheduleRenderPhaseUpdateDuringThisPass = !1;
		var shouldDoubleInvokeUserFnsInHooksDEV = !1;
		var localIdCounter = 0;
		var thenableIndexCounter = 0;
		var thenableState = null;
		var globalClientIdCounter = 0;
		function throwInvalidHookError() {
			throw Error(formatProdErrorMessage(321));
		}
		function areHookInputsEqual(nextDeps, prevDeps) {
			if (null === prevDeps) return !1;
			for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++) if (!objectIs(nextDeps[i], prevDeps[i])) return !1;
			return !0;
		}
		function renderWithHooks(current, workInProgress, Component, props, secondArg, nextRenderLanes) {
			renderLanes = nextRenderLanes;
			currentlyRenderingFiber = workInProgress;
			workInProgress.memoizedState = null;
			workInProgress.updateQueue = null;
			workInProgress.lanes = 0;
			ReactSharedInternals.H = null === current || null === current.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate;
			shouldDoubleInvokeUserFnsInHooksDEV = !1;
			nextRenderLanes = Component(props, secondArg);
			shouldDoubleInvokeUserFnsInHooksDEV = !1;
			didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(workInProgress, Component, props, secondArg));
			finishRenderingHooks(current);
			return nextRenderLanes;
		}
		function finishRenderingHooks(current) {
			ReactSharedInternals.H = ContextOnlyDispatcher;
			var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
			renderLanes = 0;
			workInProgressHook = currentHook = currentlyRenderingFiber = null;
			didScheduleRenderPhaseUpdate = !1;
			thenableIndexCounter = 0;
			thenableState = null;
			if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
			null === current || didReceiveUpdate || (current = current.dependencies, null !== current && checkIfContextChanged(current) && (didReceiveUpdate = !0));
		}
		function renderWithHooksAgain(workInProgress, Component, props, secondArg) {
			currentlyRenderingFiber = workInProgress;
			var numberOfReRenders = 0;
			do {
				didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
				thenableIndexCounter = 0;
				didScheduleRenderPhaseUpdateDuringThisPass = !1;
				if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
				numberOfReRenders += 1;
				workInProgressHook = currentHook = null;
				if (null != workInProgress.updateQueue) {
					var children = workInProgress.updateQueue;
					children.lastEffect = null;
					children.events = null;
					children.stores = null;
					null != children.memoCache && (children.memoCache.index = 0);
				}
				ReactSharedInternals.H = HooksDispatcherOnRerender;
				children = Component(props, secondArg);
			} while (didScheduleRenderPhaseUpdateDuringThisPass);
			return children;
		}
		function TransitionAwareHostComponent() {
			var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
			maybeThenable = "function" === typeof maybeThenable.then ? useThenable(maybeThenable) : maybeThenable;
			dispatcher = dispatcher.useState()[0];
			(null !== currentHook ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024);
			return maybeThenable;
		}
		function checkDidRenderIdHook() {
			var didRenderIdHook = 0 !== localIdCounter;
			localIdCounter = 0;
			return didRenderIdHook;
		}
		function bailoutHooks(current, workInProgress, lanes) {
			workInProgress.updateQueue = current.updateQueue;
			workInProgress.flags &= -2053;
			current.lanes &= ~lanes;
		}
		function resetHooksOnUnwind(workInProgress) {
			if (didScheduleRenderPhaseUpdate) {
				for (workInProgress = workInProgress.memoizedState; null !== workInProgress;) {
					var queue = workInProgress.queue;
					null !== queue && (queue.pending = null);
					workInProgress = workInProgress.next;
				}
				didScheduleRenderPhaseUpdate = !1;
			}
			renderLanes = 0;
			workInProgressHook = currentHook = currentlyRenderingFiber = null;
			didScheduleRenderPhaseUpdateDuringThisPass = !1;
			thenableIndexCounter = localIdCounter = 0;
			thenableState = null;
		}
		function mountWorkInProgressHook() {
			var hook = {
				memoizedState: null,
				baseState: null,
				baseQueue: null,
				queue: null,
				next: null
			};
			null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook;
			return workInProgressHook;
		}
		function updateWorkInProgressHook() {
			if (null === currentHook) {
				var nextCurrentHook = currentlyRenderingFiber.alternate;
				nextCurrentHook = null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
			} else nextCurrentHook = currentHook.next;
			var nextWorkInProgressHook = null === workInProgressHook ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
			if (null !== nextWorkInProgressHook) workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
			else {
				if (null === nextCurrentHook) {
					if (null === currentlyRenderingFiber.alternate) throw Error(formatProdErrorMessage(467));
					throw Error(formatProdErrorMessage(310));
				}
				currentHook = nextCurrentHook;
				nextCurrentHook = {
					memoizedState: currentHook.memoizedState,
					baseState: currentHook.baseState,
					baseQueue: currentHook.baseQueue,
					queue: currentHook.queue,
					next: null
				};
				null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
			}
			return workInProgressHook;
		}
		function createFunctionComponentUpdateQueue() {
			return {
				lastEffect: null,
				events: null,
				stores: null,
				memoCache: null
			};
		}
		function useThenable(thenable) {
			var index = thenableIndexCounter;
			thenableIndexCounter += 1;
			null === thenableState && (thenableState = []);
			thenable = trackUsedThenable(thenableState, thenable, index);
			index = currentlyRenderingFiber;
			null === (null === workInProgressHook ? index.memoizedState : workInProgressHook.next) && (index = index.alternate, ReactSharedInternals.H = null === index || null === index.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate);
			return thenable;
		}
		function use(usable) {
			if (null !== usable && "object" === typeof usable) {
				if ("function" === typeof usable.then) return useThenable(usable);
				if (usable.$$typeof === REACT_RECOVERABLE_TYPE) return;
				if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
			}
			throw Error(formatProdErrorMessage(438, String(usable)));
		}
		function useMemoCache(size) {
			var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
			null !== updateQueue && (memoCache = updateQueue.memoCache);
			if (null == memoCache) {
				var current = currentlyRenderingFiber.alternate;
				null !== current && (current = current.updateQueue, null !== current && (current = current.memoCache, null != current && (memoCache = {
					data: current.data.map(function(array) {
						return array.slice();
					}),
					index: 0
				})));
			}
			memoCache ??= {
				data: [],
				index: 0
			};
			null === updateQueue && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue);
			updateQueue.memoCache = memoCache;
			updateQueue = memoCache.data[memoCache.index];
			if (void 0 === updateQueue) for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0; current < size; current++) updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
			memoCache.index++;
			return updateQueue;
		}
		function basicStateReducer(state, action) {
			return "function" === typeof action ? action(state) : action;
		}
		function updateReducer(reducer) {
			return updateReducerImpl(updateWorkInProgressHook(), currentHook, reducer);
		}
		function updateReducerImpl(hook, current, reducer) {
			var queue = hook.queue;
			if (null === queue) throw Error(formatProdErrorMessage(311));
			queue.lastRenderedReducer = reducer;
			var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
			if (null !== pendingQueue) {
				if (null !== baseQueue) {
					var baseFirst = baseQueue.next;
					baseQueue.next = pendingQueue.next;
					pendingQueue.next = baseFirst;
				}
				current.baseQueue = baseQueue = pendingQueue;
				queue.pending = null;
			}
			pendingQueue = hook.baseState;
			if (null === baseQueue) hook.memoizedState = pendingQueue;
			else {
				current = baseQueue.next;
				var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$64 = !1;
				do {
					var updateLane = update.lane & -536870913;
					if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
						var revertLane = update.revertLane;
						if (0 === revertLane) null !== newBaseQueueLast && (newBaseQueueLast = newBaseQueueLast.next = {
							lane: 0,
							revertLane: 0,
							gesture: null,
							action: update.action,
							hasEagerState: update.hasEagerState,
							eagerState: update.eagerState,
							next: null
						}), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
						else if ((renderLanes & revertLane) === revertLane) {
							update = update.next;
							revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = !0);
							continue;
						} else updateLane = {
							lane: 0,
							revertLane: update.revertLane,
							gesture: null,
							action: update.action,
							hasEagerState: update.hasEagerState,
							eagerState: update.eagerState,
							next: null
						}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
						updateLane = update.action;
						shouldDoubleInvokeUserFnsInHooksDEV && reducer(pendingQueue, updateLane);
						pendingQueue = update.hasEagerState ? update.eagerState : reducer(pendingQueue, updateLane);
					} else revertLane = {
						lane: updateLane,
						revertLane: update.revertLane,
						gesture: update.gesture,
						action: update.action,
						hasEagerState: update.hasEagerState,
						eagerState: update.eagerState,
						next: null
					}, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
					update = update.next;
				} while (null !== update && update !== current);
				null === newBaseQueueLast ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst;
				if (!objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = !0, didReadFromEntangledAsyncAction$64 && (reducer = currentEntangledActionThenable, null !== reducer))) throw reducer;
				hook.memoizedState = pendingQueue;
				hook.baseState = baseFirst;
				hook.baseQueue = newBaseQueueLast;
				queue.lastRenderedState = pendingQueue;
			}
			null === baseQueue && (queue.lanes = 0);
			return [hook.memoizedState, queue.dispatch];
		}
		function rerenderReducer(reducer) {
			var hook = updateWorkInProgressHook(), queue = hook.queue;
			if (null === queue) throw Error(formatProdErrorMessage(311));
			queue.lastRenderedReducer = reducer;
			var dispatch = queue.dispatch, lastRenderPhaseUpdate = queue.pending, newState = hook.memoizedState;
			if (null !== lastRenderPhaseUpdate) {
				queue.pending = null;
				var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
				do
					newState = reducer(newState, update.action), update = update.next;
				while (update !== lastRenderPhaseUpdate);
				objectIs(newState, hook.memoizedState) || (didReceiveUpdate = !0);
				hook.memoizedState = newState;
				null === hook.baseQueue && (hook.baseState = newState);
				queue.lastRenderedState = newState;
			}
			return [newState, dispatch];
		}
		function updateSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
			var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
			if (isHydrating$jscomp$0) {
				if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
				getServerSnapshot = getServerSnapshot();
			} else getServerSnapshot = getSnapshot();
			var snapshotChanged = !objectIs((currentHook || hook).memoizedState, getServerSnapshot);
			snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = !0);
			hook = hook.queue;
			updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe), [subscribe]);
			subscribe = hook.getSnapshot !== getSnapshot || snapshotChanged || null !== workInProgressHook && 0 !== (workInProgressHook.memoizedState.tag & 1);
			pushSimpleEffect(subscribe ? 9 : 8, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, hook, getServerSnapshot, getSnapshot), null);
			if (subscribe) {
				fiber.flags |= 2048;
				if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
				isHydrating$jscomp$0 || 0 !== (renderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
			}
			return getServerSnapshot;
		}
		function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
			fiber.flags |= 16384;
			fiber = {
				getSnapshot,
				value: renderedSnapshot
			};
			getSnapshot = currentlyRenderingFiber.updateQueue;
			null === getSnapshot ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, null === renderedSnapshot ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
		}
		function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
			inst.value = nextSnapshot;
			inst.getSnapshot = getSnapshot;
			checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
		}
		function subscribeToStore(fiber, inst, subscribe) {
			return subscribe(function() {
				checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
			});
		}
		function checkIfSnapshotChanged(inst) {
			var latestGetSnapshot = inst.getSnapshot;
			inst = inst.value;
			try {
				var nextValue = latestGetSnapshot();
				return !objectIs(inst, nextValue);
			} catch (error) {
				return !0;
			}
		}
		function forceStoreRerender(fiber) {
			var root = enqueueConcurrentRenderForLane(fiber, 2);
			null !== root && scheduleUpdateOnFiber(root, fiber, 2);
		}
		function mountStateImpl(initialState) {
			var hook = mountWorkInProgressHook();
			if ("function" === typeof initialState) {
				var initialStateInitializer = initialState;
				initialState = initialStateInitializer();
				if (shouldDoubleInvokeUserFnsInHooksDEV) {
					setIsStrictModeForDevtools(!0);
					try {
						initialStateInitializer();
					} finally {
						setIsStrictModeForDevtools(!1);
					}
				}
			}
			hook.memoizedState = hook.baseState = initialState;
			hook.queue = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: basicStateReducer,
				lastRenderedState: initialState
			};
			return hook;
		}
		function updateOptimisticImpl(hook, current, passthrough, reducer) {
			hook.baseState = passthrough;
			return updateReducerImpl(hook, currentHook, "function" === typeof reducer ? reducer : basicStateReducer);
		}
		function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
			if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
			fiber = actionQueue.action;
			if (null !== fiber) {
				var actionNode = {
					payload,
					action: fiber,
					next: null,
					isTransition: !0,
					status: "pending",
					value: null,
					reason: null,
					listeners: [],
					then: function(listener) {
						actionNode.listeners.push(listener);
					}
				};
				null !== ReactSharedInternals.T ? setPendingState(!0) : actionNode.isTransition = !1;
				setState(actionNode);
				setPendingState = actionQueue.pending;
				null === setPendingState ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
			}
		}
		function runActionStateAction(actionQueue, node) {
			var action = node.action, payload = node.payload, prevState = actionQueue.state;
			if (node.isTransition) {
				var prevTransition = ReactSharedInternals.T, currentTransition = {};
				currentTransition.types = null !== prevTransition ? prevTransition.types : null;
				ReactSharedInternals.T = currentTransition;
				try {
					var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
					null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
					handleActionReturnValue(actionQueue, node, returnValue);
				} catch (error) {
					onActionError(actionQueue, node, error);
				} finally {
					null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
				}
			} else try {
				prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
			} catch (error$70) {
				onActionError(actionQueue, node, error$70);
			}
		}
		function handleActionReturnValue(actionQueue, node, returnValue) {
			null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then ? returnValue.then(function(nextState) {
				onActionSuccess(actionQueue, node, nextState);
			}, function(error) {
				return onActionError(actionQueue, node, error);
			}) : onActionSuccess(actionQueue, node, returnValue);
		}
		function onActionSuccess(actionQueue, actionNode, nextState) {
			actionNode.status = "fulfilled";
			actionNode.value = nextState;
			notifyActionListeners(actionNode);
			actionQueue.state = nextState;
			actionNode = actionQueue.pending;
			null !== actionNode && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
		}
		function onActionError(actionQueue, actionNode, error) {
			var last = actionQueue.pending;
			actionQueue.pending = null;
			if (null !== last) {
				last = last.next;
				do
					actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
				while (actionNode !== last);
			}
			actionQueue.action = null;
		}
		function notifyActionListeners(actionNode) {
			actionNode = actionNode.listeners;
			for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
		}
		function actionStateReducer(oldState, newState) {
			return newState;
		}
		function mountActionState(action, initialStateProp) {
			if (isHydrating) {
				var ssrFormState = workInProgressRoot.formState;
				if (null !== ssrFormState) {
					a: {
						var JSCompiler_inline_result = currentlyRenderingFiber;
						if (isHydrating) {
							if (nextHydratableInstance) {
								b: {
									var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
									for (var inRootOrSingleton = rootOrSingletonContext; 8 !== JSCompiler_inline_result$jscomp$0.nodeType;) {
										if (!inRootOrSingleton) {
											JSCompiler_inline_result$jscomp$0 = null;
											break b;
										}
										JSCompiler_inline_result$jscomp$0 = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
										if (null === JSCompiler_inline_result$jscomp$0) {
											JSCompiler_inline_result$jscomp$0 = null;
											break b;
										}
									}
									inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
									JSCompiler_inline_result$jscomp$0 = "F!" === inRootOrSingleton || "F" === inRootOrSingleton ? JSCompiler_inline_result$jscomp$0 : null;
								}
								if (JSCompiler_inline_result$jscomp$0) {
									nextHydratableInstance = getNextHydratable(JSCompiler_inline_result$jscomp$0.nextSibling);
									JSCompiler_inline_result = "F!" === JSCompiler_inline_result$jscomp$0.data;
									break a;
								}
							}
							throwOnHydrationMismatch(JSCompiler_inline_result);
						}
						JSCompiler_inline_result = !1;
					}
					JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
				}
			}
			ssrFormState = mountWorkInProgressHook();
			ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
			JSCompiler_inline_result = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: actionStateReducer,
				lastRenderedState: initialStateProp
			};
			ssrFormState.queue = JSCompiler_inline_result;
			ssrFormState = dispatchSetState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result);
			JSCompiler_inline_result.dispatch = ssrFormState;
			JSCompiler_inline_result = mountStateImpl(!1);
			inRootOrSingleton = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !1, JSCompiler_inline_result.queue);
			JSCompiler_inline_result = mountWorkInProgressHook();
			JSCompiler_inline_result$jscomp$0 = {
				state: initialStateProp,
				dispatch: null,
				action,
				pending: null
			};
			JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
			ssrFormState = dispatchActionState.bind(null, currentlyRenderingFiber, JSCompiler_inline_result$jscomp$0, inRootOrSingleton, ssrFormState);
			JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
			JSCompiler_inline_result.memoizedState = action;
			return [
				initialStateProp,
				ssrFormState,
				!1
			];
		}
		function updateActionState(action) {
			return updateActionStateImpl(updateWorkInProgressHook(), currentHook, action);
		}
		function updateActionStateImpl(stateHook, currentStateHook, action) {
			currentStateHook = updateReducerImpl(stateHook, currentStateHook, actionStateReducer)[0];
			stateHook = updateReducer(basicStateReducer)[0];
			if ("object" === typeof currentStateHook && null !== currentStateHook && "function" === typeof currentStateHook.then) try {
				var state = useThenable(currentStateHook);
			} catch (x) {
				if (x === SuspenseException) throw SuspenseActionException;
				throw x;
			}
			else state = currentStateHook;
			currentStateHook = updateWorkInProgressHook();
			var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
			action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(9, { destroy: void 0 }, actionStateActionEffect.bind(null, actionQueue, action), null));
			return [
				state,
				dispatch,
				stateHook
			];
		}
		function actionStateActionEffect(actionQueue, action) {
			actionQueue.action = action;
		}
		function rerenderActionState(action) {
			var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
			if (null !== currentStateHook) return updateActionStateImpl(stateHook, currentStateHook, action);
			updateWorkInProgressHook();
			stateHook = stateHook.memoizedState;
			currentStateHook = updateWorkInProgressHook();
			var dispatch = currentStateHook.queue.dispatch;
			currentStateHook.memoizedState = action;
			return [
				stateHook,
				dispatch,
				!1
			];
		}
		function pushSimpleEffect(tag, inst, create, deps) {
			tag = {
				tag,
				create,
				deps,
				inst,
				next: null
			};
			inst = currentlyRenderingFiber.updateQueue;
			null === inst && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst);
			create = inst.lastEffect;
			null === create ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag);
			return tag;
		}
		function updateRef() {
			return updateWorkInProgressHook().memoizedState;
		}
		function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
			var hook = mountWorkInProgressHook();
			currentlyRenderingFiber.flags |= fiberFlags;
			hook.memoizedState = pushSimpleEffect(1 | hookFlags, { destroy: void 0 }, create, void 0 === deps ? null : deps);
		}
		function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
			var hook = updateWorkInProgressHook();
			deps = void 0 === deps ? null : deps;
			var inst = hook.memoizedState.inst;
			null !== currentHook && null !== deps && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(1 | hookFlags, inst, create, deps));
		}
		function mountEffect(create, deps) {
			mountEffectImpl(8390656, 8, create, deps);
		}
		function updateEffect(create, deps) {
			updateEffectImpl(2048, 8, create, deps);
		}
		function useEffectEventImpl(payload) {
			currentlyRenderingFiber.flags |= 4;
			var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
			if (null === componentUpdateQueue) componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
			else {
				var events = componentUpdateQueue.events;
				null === events ? componentUpdateQueue.events = [payload] : events.push(payload);
			}
		}
		function updateEvent(callback) {
			var ref = updateWorkInProgressHook().memoizedState;
			useEffectEventImpl({
				ref,
				nextImpl: callback
			});
			return function() {
				if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
				return ref.impl.apply(void 0, arguments);
			};
		}
		function updateInsertionEffect(create, deps) {
			return updateEffectImpl(4, 2, create, deps);
		}
		function updateLayoutEffect(create, deps) {
			return updateEffectImpl(4, 4, create, deps);
		}
		function imperativeHandleEffect(create, ref) {
			if ("function" === typeof ref) {
				create = create();
				var refCleanup = ref(create);
				return function() {
					"function" === typeof refCleanup ? refCleanup() : ref(null);
				};
			}
			if (null !== ref && void 0 !== ref) return create = create(), ref.current = create, function() {
				ref.current = null;
			};
		}
		function updateImperativeHandle(ref, create, deps) {
			deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
			updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
		}
		function mountDebugValue() {}
		function updateCallback(callback, deps) {
			var hook = updateWorkInProgressHook();
			deps = void 0 === deps ? null : deps;
			var prevState = hook.memoizedState;
			if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
			hook.memoizedState = [callback, deps];
			return callback;
		}
		function updateMemo(nextCreate, deps) {
			var hook = updateWorkInProgressHook();
			deps = void 0 === deps ? null : deps;
			var prevState = hook.memoizedState;
			if (null !== deps && areHookInputsEqual(deps, prevState[1])) return prevState[0];
			prevState = nextCreate();
			if (shouldDoubleInvokeUserFnsInHooksDEV) {
				setIsStrictModeForDevtools(!0);
				try {
					nextCreate();
				} finally {
					setIsStrictModeForDevtools(!1);
				}
			}
			hook.memoizedState = [prevState, deps];
			return prevState;
		}
		function mountDeferredValueImpl(hook, value, initialValue) {
			if (void 0 === initialValue || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return hook.memoizedState = value;
			hook.memoizedState = initialValue;
			hook = requestDeferredLane();
			currentlyRenderingFiber.lanes |= hook;
			workInProgressRootSkippedLanes |= hook;
			return initialValue;
		}
		function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
			if (objectIs(value, prevValue)) return value;
			if (null !== currentTreeHiddenStackCursor.current) return hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = !0), hook;
			if (0 === (renderLanes & 106) || 0 !== (renderLanes & 0x40000000) && 0 === (workInProgressRootRenderLanes & 261930)) return didReceiveUpdate = !0, hook.memoizedState = value;
			hook = requestDeferredLane();
			currentlyRenderingFiber.lanes |= hook;
			workInProgressRootSkippedLanes |= hook;
			return prevValue;
		}
		function startTransition(fiber, queue, pendingState, finishedState, callback) {
			var previousPriority = ReactDOMSharedInternals.p;
			ReactDOMSharedInternals.p = 0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
			var prevTransition = ReactSharedInternals.T, currentTransition = {};
			currentTransition.types = null !== prevTransition ? prevTransition.types : null;
			ReactSharedInternals.T = currentTransition;
			dispatchOptimisticSetState(fiber, !1, queue, pendingState);
			try {
				var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
				null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
				if (null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then) dispatchSetStateInternal(fiber, queue, chainThenableValue(returnValue, finishedState), requestUpdateLane(fiber));
				else dispatchSetStateInternal(fiber, queue, finishedState, requestUpdateLane(fiber));
			} catch (error) {
				dispatchSetStateInternal(fiber, queue, {
					then: function() {},
					status: "rejected",
					reason: error
				}, requestUpdateLane());
			} finally {
				ReactDOMSharedInternals.p = previousPriority, null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
			}
		}
		function noop() {}
		function startHostTransition(formFiber, pendingState, action, formData) {
			if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
			startTransition(formFiber, ensureFormComponentIsStateful(formFiber).queue, pendingState, sharedNotPendingObject, null === action ? noop : function() {
				requestFormReset$1(formFiber);
				return action(formData);
			});
		}
		function ensureFormComponentIsStateful(formFiber) {
			var existingStateHook = formFiber.memoizedState;
			if (null !== existingStateHook) return existingStateHook;
			existingStateHook = {
				memoizedState: sharedNotPendingObject,
				baseState: sharedNotPendingObject,
				baseQueue: null,
				queue: {
					pending: null,
					lanes: 0,
					dispatch: null,
					lastRenderedReducer: basicStateReducer,
					lastRenderedState: sharedNotPendingObject
				},
				next: null
			};
			var initialResetState = {};
			existingStateHook.next = {
				memoizedState: initialResetState,
				baseState: initialResetState,
				baseQueue: null,
				queue: {
					pending: null,
					lanes: 0,
					dispatch: null,
					lastRenderedReducer: basicStateReducer,
					lastRenderedState: initialResetState
				},
				next: null
			};
			formFiber.memoizedState = existingStateHook;
			formFiber = formFiber.alternate;
			null !== formFiber && (formFiber.memoizedState = existingStateHook);
			return existingStateHook;
		}
		function requestFormReset$1(formFiber) {
			var stateHook = ensureFormComponentIsStateful(formFiber);
			null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
			dispatchSetStateInternal(formFiber, stateHook.next.queue, {}, requestUpdateLane());
		}
		function useHostTransitionStatus() {
			return readContext(HostTransitionContext);
		}
		function updateId() {
			return updateWorkInProgressHook().memoizedState;
		}
		function updateRefresh() {
			return updateWorkInProgressHook().memoizedState;
		}
		function refreshCache(fiber) {
			for (var provider = fiber.return; null !== provider;) {
				switch (provider.tag) {
					case 24:
					case 3:
						var lane = requestUpdateLane();
						fiber = createUpdate(lane);
						var root$73 = enqueueUpdate(provider, fiber, lane);
						null !== root$73 && (scheduleUpdateOnFiber(root$73, provider, lane), entangleTransitions(root$73, provider, lane));
						provider = { cache: createCache() };
						fiber.payload = provider;
						return;
				}
				provider = provider.return;
			}
		}
		function dispatchReducerAction(fiber, queue, action) {
			var lane = requestUpdateLane();
			action = {
				lane,
				revertLane: 0,
				gesture: null,
				action,
				hasEagerState: !1,
				eagerState: null,
				next: null
			};
			isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), null !== action && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
		}
		function dispatchSetState(fiber, queue, action) {
			dispatchSetStateInternal(fiber, queue, action, requestUpdateLane());
		}
		function dispatchSetStateInternal(fiber, queue, action, lane) {
			var update = {
				lane,
				revertLane: 0,
				gesture: null,
				action,
				hasEagerState: !1,
				eagerState: null,
				next: null
			};
			if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
			else {
				var alternate = fiber.alternate;
				if (0 === fiber.lanes && (null === alternate || 0 === alternate.lanes) && (alternate = queue.lastRenderedReducer, null !== alternate)) try {
					var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
					update.hasEagerState = !0;
					update.eagerState = eagerState;
					if (objectIs(eagerState, currentState)) return enqueueUpdate$1(fiber, queue, update, 0), null === workInProgressRoot && finishQueueingConcurrentUpdates(), !1;
				} catch (error) {}
				action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
				if (null !== action) return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), !0;
			}
			return !1;
		}
		function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
			action = {
				lane: 2,
				revertLane: requestTransitionLane(),
				gesture: null,
				action,
				hasEagerState: !1,
				eagerState: null,
				next: null
			};
			if (isRenderPhaseUpdate(fiber)) {
				if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
			} else throwIfDuringRender = enqueueConcurrentHookUpdate(fiber, queue, action, 2), null !== throwIfDuringRender && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
		}
		function isRenderPhaseUpdate(fiber) {
			var alternate = fiber.alternate;
			return fiber === currentlyRenderingFiber || null !== alternate && alternate === currentlyRenderingFiber;
		}
		function enqueueRenderPhaseUpdate(queue, update) {
			didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = !0;
			var pending = queue.pending;
			null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
			queue.pending = update;
		}
		function entangleTransitionUpdate(root, queue, lane) {
			if (0 !== (lane & 4194048)) {
				var queueLanes = queue.lanes;
				queueLanes &= root.pendingLanes;
				lane |= queueLanes;
				queue.lanes = lane;
				markRootEntangled(root, lane);
			}
		}
		var ContextOnlyDispatcher = {
			readContext,
			use,
			useCallback: throwInvalidHookError,
			useContext: throwInvalidHookError,
			useEffect: throwInvalidHookError,
			useImperativeHandle: throwInvalidHookError,
			useLayoutEffect: throwInvalidHookError,
			useInsertionEffect: throwInvalidHookError,
			useMemo: throwInvalidHookError,
			useReducer: throwInvalidHookError,
			useRef: throwInvalidHookError,
			useState: throwInvalidHookError,
			useDebugValue: throwInvalidHookError,
			useDeferredValue: throwInvalidHookError,
			useTransition: throwInvalidHookError,
			useSyncExternalStore: throwInvalidHookError,
			useId: throwInvalidHookError,
			useHostTransitionStatus: throwInvalidHookError,
			useFormState: throwInvalidHookError,
			useActionState: throwInvalidHookError,
			useOptimistic: throwInvalidHookError,
			useMemoCache: throwInvalidHookError,
			useCacheRefresh: throwInvalidHookError,
			useEffectEvent: throwInvalidHookError
		};
		var HooksDispatcherOnMount = {
			readContext,
			use,
			useCallback: function(callback, deps) {
				mountWorkInProgressHook().memoizedState = [callback, void 0 === deps ? null : deps];
				return callback;
			},
			useContext: readContext,
			useEffect: mountEffect,
			useImperativeHandle: function(ref, create, deps) {
				deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
				mountEffectImpl(4194308, 4, imperativeHandleEffect.bind(null, create, ref), deps);
			},
			useLayoutEffect: function(create, deps) {
				return mountEffectImpl(4194308, 4, create, deps);
			},
			useInsertionEffect: function(create, deps) {
				mountEffectImpl(4, 2, create, deps);
			},
			useMemo: function(nextCreate, deps) {
				var hook = mountWorkInProgressHook();
				deps = void 0 === deps ? null : deps;
				var nextValue = nextCreate();
				if (shouldDoubleInvokeUserFnsInHooksDEV) {
					setIsStrictModeForDevtools(!0);
					try {
						nextCreate();
					} finally {
						setIsStrictModeForDevtools(!1);
					}
				}
				hook.memoizedState = [nextValue, deps];
				return nextValue;
			},
			useReducer: function(reducer, initialArg, init) {
				var hook = mountWorkInProgressHook();
				if (void 0 !== init) {
					var initialState = init(initialArg);
					if (shouldDoubleInvokeUserFnsInHooksDEV) {
						setIsStrictModeForDevtools(!0);
						try {
							init(initialArg);
						} finally {
							setIsStrictModeForDevtools(!1);
						}
					}
				} else initialState = initialArg;
				hook.memoizedState = hook.baseState = initialState;
				reducer = {
					pending: null,
					lanes: 0,
					dispatch: null,
					lastRenderedReducer: reducer,
					lastRenderedState: initialState
				};
				hook.queue = reducer;
				reducer = reducer.dispatch = dispatchReducerAction.bind(null, currentlyRenderingFiber, reducer);
				return [hook.memoizedState, reducer];
			},
			useRef: function(initialValue) {
				var hook = mountWorkInProgressHook();
				initialValue = { current: initialValue };
				return hook.memoizedState = initialValue;
			},
			useState: function(initialState) {
				initialState = mountStateImpl(initialState);
				var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
				queue.dispatch = dispatch;
				return [initialState.memoizedState, dispatch];
			},
			useDebugValue: mountDebugValue,
			useDeferredValue: function(value, initialValue) {
				return mountDeferredValueImpl(mountWorkInProgressHook(), value, initialValue);
			},
			useTransition: function() {
				var stateHook = mountStateImpl(!1);
				stateHook = startTransition.bind(null, currentlyRenderingFiber, stateHook.queue, !0, !1);
				mountWorkInProgressHook().memoizedState = stateHook;
				return [!1, stateHook];
			},
			useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
				var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
				if (isHydrating) {
					if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
					getServerSnapshot = getServerSnapshot();
				} else {
					getServerSnapshot = getSnapshot();
					if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
					0 !== (workInProgressRootRenderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
				}
				hook.memoizedState = getServerSnapshot;
				var inst = {
					value: getServerSnapshot,
					getSnapshot
				};
				hook.queue = inst;
				mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe), [subscribe]);
				fiber.flags |= 2048;
				pushSimpleEffect(9, { destroy: void 0 }, updateStoreInstance.bind(null, fiber, inst, getServerSnapshot, getSnapshot), null);
				return getServerSnapshot;
			},
			useId: function() {
				var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
				if (isHydrating) {
					var JSCompiler_inline_result = treeContextOverflow;
					var idWithLeadingBit = treeContextId;
					JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result;
					identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
					JSCompiler_inline_result = localIdCounter++;
					0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
					identifierPrefix += "_";
				} else JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
				return hook.memoizedState = identifierPrefix;
			},
			useHostTransitionStatus,
			useFormState: mountActionState,
			useActionState: mountActionState,
			useOptimistic: function(passthrough) {
				var hook = mountWorkInProgressHook();
				hook.memoizedState = hook.baseState = passthrough;
				var queue = {
					pending: null,
					lanes: 0,
					dispatch: null,
					lastRenderedReducer: null,
					lastRenderedState: null
				};
				hook.queue = queue;
				hook = dispatchOptimisticSetState.bind(null, currentlyRenderingFiber, !0, queue);
				queue.dispatch = hook;
				return [passthrough, hook];
			},
			useMemoCache,
			useCacheRefresh: function() {
				return mountWorkInProgressHook().memoizedState = refreshCache.bind(null, currentlyRenderingFiber);
			},
			useEffectEvent: function(callback) {
				var hook = mountWorkInProgressHook(), ref = { impl: callback };
				hook.memoizedState = ref;
				return function() {
					if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
					return ref.impl.apply(void 0, arguments);
				};
			}
		};
		var HooksDispatcherOnUpdate = {
			readContext,
			use,
			useCallback: updateCallback,
			useContext: readContext,
			useEffect: updateEffect,
			useImperativeHandle: updateImperativeHandle,
			useInsertionEffect: updateInsertionEffect,
			useLayoutEffect: updateLayoutEffect,
			useMemo: updateMemo,
			useReducer: updateReducer,
			useRef: updateRef,
			useState: function() {
				return updateReducer(basicStateReducer);
			},
			useDebugValue: mountDebugValue,
			useDeferredValue: function(value, initialValue) {
				return updateDeferredValueImpl(updateWorkInProgressHook(), currentHook.memoizedState, value, initialValue);
			},
			useTransition: function() {
				var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
				return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
			},
			useSyncExternalStore: updateSyncExternalStore,
			useId: updateId,
			useHostTransitionStatus,
			useFormState: updateActionState,
			useActionState: updateActionState,
			useOptimistic: function(passthrough, reducer) {
				return updateOptimisticImpl(updateWorkInProgressHook(), currentHook, passthrough, reducer);
			},
			useMemoCache,
			useCacheRefresh: updateRefresh,
			useEffectEvent: updateEvent
		};
		var HooksDispatcherOnRerender = {
			readContext,
			use,
			useCallback: updateCallback,
			useContext: readContext,
			useEffect: updateEffect,
			useImperativeHandle: updateImperativeHandle,
			useInsertionEffect: updateInsertionEffect,
			useLayoutEffect: updateLayoutEffect,
			useMemo: updateMemo,
			useReducer: rerenderReducer,
			useRef: updateRef,
			useState: function() {
				return rerenderReducer(basicStateReducer);
			},
			useDebugValue: mountDebugValue,
			useDeferredValue: function(value, initialValue) {
				var hook = updateWorkInProgressHook();
				return null === currentHook ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(hook, currentHook.memoizedState, value, initialValue);
			},
			useTransition: function() {
				var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
				return ["boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable), start];
			},
			useSyncExternalStore: updateSyncExternalStore,
			useId: updateId,
			useHostTransitionStatus,
			useFormState: rerenderActionState,
			useActionState: rerenderActionState,
			useOptimistic: function(passthrough, reducer) {
				var hook = updateWorkInProgressHook();
				if (null !== currentHook) return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
				hook.baseState = passthrough;
				return [passthrough, hook.queue.dispatch];
			},
			useMemoCache,
			useCacheRefresh: updateRefresh,
			useEffectEvent: updateEvent
		};
		function applyDerivedStateFromProps(workInProgress, ctor, getDerivedStateFromProps, nextProps) {
			ctor = workInProgress.memoizedState;
			getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
			getDerivedStateFromProps = null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps ? ctor : assign({}, ctor, getDerivedStateFromProps);
			workInProgress.memoizedState = getDerivedStateFromProps;
			0 === workInProgress.lanes && (workInProgress.updateQueue.baseState = getDerivedStateFromProps);
		}
		var classComponentUpdater = {
			enqueueSetState: function(inst, payload, callback) {
				inst = inst._reactInternals;
				var lane = requestUpdateLane(), update = createUpdate(lane);
				update.payload = payload;
				void 0 !== callback && null !== callback && (update.callback = callback);
				payload = enqueueUpdate(inst, update, lane);
				null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
			},
			enqueueReplaceState: function(inst, payload, callback) {
				inst = inst._reactInternals;
				var lane = requestUpdateLane(), update = createUpdate(lane);
				update.tag = 1;
				update.payload = payload;
				void 0 !== callback && null !== callback && (update.callback = callback);
				payload = enqueueUpdate(inst, update, lane);
				null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
			},
			enqueueForceUpdate: function(inst, callback) {
				inst = inst._reactInternals;
				var lane = requestUpdateLane(), update = createUpdate(lane);
				update.tag = 2;
				void 0 !== callback && null !== callback && (update.callback = callback);
				callback = enqueueUpdate(inst, update, lane);
				null !== callback && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
			}
		};
		function checkShouldComponentUpdate(workInProgress, ctor, oldProps, newProps, oldState, newState, nextContext) {
			workInProgress = workInProgress.stateNode;
			return "function" === typeof workInProgress.shouldComponentUpdate ? workInProgress.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : !0;
		}
		function callComponentWillReceiveProps(workInProgress, instance, newProps, nextContext) {
			workInProgress = instance.state;
			"function" === typeof instance.componentWillReceiveProps && instance.componentWillReceiveProps(newProps, nextContext);
			"function" === typeof instance.UNSAFE_componentWillReceiveProps && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
			instance.state !== workInProgress && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
		}
		function resolveClassComponentProps(Component, baseProps) {
			var newProps = baseProps;
			if ("ref" in baseProps) {
				newProps = {};
				for (var propName in baseProps) "ref" !== propName && (newProps[propName] = baseProps[propName]);
			}
			if (Component = Component.defaultProps) {
				newProps === baseProps && (newProps = assign({}, newProps));
				for (var propName$77 in Component) void 0 === newProps[propName$77] && (newProps[propName$77] = Component[propName$77]);
			}
			return newProps;
		}
		function defaultOnUncaughtError(error) {
			reportGlobalError(error);
		}
		function defaultOnCaughtError(error) {
			console.error(error);
		}
		function defaultOnRecoverableError(error) {
			reportGlobalError(error);
		}
		function logUncaughtError(root, errorInfo) {
			try {
				(0, root.onUncaughtError)(errorInfo.value, { componentStack: errorInfo.stack });
			} catch (e$78) {
				setTimeout(function() {
					throw e$78;
				});
			}
		}
		function logCaughtError(root, boundary, errorInfo) {
			try {
				(0, root.onCaughtError)(errorInfo.value, {
					componentStack: errorInfo.stack,
					errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
				});
			} catch (e$79) {
				setTimeout(function() {
					throw e$79;
				});
			}
		}
		function createRootErrorUpdate(root, errorInfo, lane) {
			lane = createUpdate(lane);
			lane.tag = 3;
			lane.payload = { element: null };
			lane.callback = function() {
				logUncaughtError(root, errorInfo);
			};
			return lane;
		}
		function createClassErrorUpdate(lane) {
			lane = createUpdate(lane);
			lane.tag = 3;
			return lane;
		}
		function initializeClassErrorUpdate(update, root, fiber, errorInfo) {
			var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
			if ("function" === typeof getDerivedStateFromError) {
				var error = errorInfo.value;
				update.payload = function() {
					return getDerivedStateFromError(error);
				};
				update.callback = function() {
					logCaughtError(root, fiber, errorInfo);
				};
			}
			var inst = fiber.stateNode;
			null !== inst && "function" === typeof inst.componentDidCatch && (update.callback = function() {
				logCaughtError(root, fiber, errorInfo);
				"function" !== typeof getDerivedStateFromError && (null === legacyErrorBoundariesThatAlreadyFailed ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
				var stack = errorInfo.stack;
				this.componentDidCatch(errorInfo.value, { componentStack: null !== stack ? stack : "" });
			});
		}
		function throwException(root, returnFiber, sourceFiber, value, rootRenderLanes) {
			sourceFiber.flags |= 32768;
			if (null !== value && "object" === typeof value && "function" === typeof value.then) {
				returnFiber = sourceFiber.alternate;
				null !== returnFiber && propagateParentContextChanges(returnFiber, sourceFiber, rootRenderLanes, !0);
				sourceFiber = suspenseHandlerStackCursor.current;
				if (null !== sourceFiber) {
					switch (sourceFiber.tag) {
						case 31:
						case 13:
						case 19: return null === shellBoundary ? renderDidSuspendDelayIfPossible() : null === sourceFiber.alternate && 0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root, value, rootRenderLanes)), !1;
						case 22: return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? (returnFiber = {
							transitions: null,
							markerInstances: null,
							retryQueue: /* @__PURE__ */ new Set([value])
						}, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, null === sourceFiber ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root, value, rootRenderLanes)), !1;
					}
					throw Error(formatProdErrorMessage(435, sourceFiber.tag));
				}
				attachPingListener(root, value, rootRenderLanes);
				renderDidSuspendDelayIfPossible();
				return !1;
			}
			if (isHydrating) return returnFiber = suspenseHandlerStackCursor.current, null !== returnFiber ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), { cause: value }), queueHydrationError(createCapturedValueAtFiber(returnFiber, sourceFiber))), root = root.current.alternate, root.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(root.stateNode, value, rootRenderLanes), enqueueCapturedUpdate(root, rootRenderLanes), 4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2)), !1;
			var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
			wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
			null === workInProgressRootConcurrentErrors ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError);
			4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
			if (null === returnFiber) return !0;
			value = createCapturedValueAtFiber(value, sourceFiber);
			sourceFiber = returnFiber;
			do {
				switch (sourceFiber.tag) {
					case 3: return sourceFiber.flags |= 65536, root = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root, root = createRootErrorUpdate(sourceFiber.stateNode, value, root), enqueueCapturedUpdate(sourceFiber, root), !1;
					case 1:
						returnFiber = sourceFiber.type;
						wrapperError = sourceFiber.stateNode;
						if (0 === (sourceFiber.flags & 128) && ("function" === typeof returnFiber.getDerivedStateFromError || null !== wrapperError && "function" === typeof wrapperError.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError)))) return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(rootRenderLanes, root, sourceFiber, value), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), !1;
						break;
					case 22: if (null !== sourceFiber.memoizedState) return sourceFiber.flags |= 65536, !1;
				}
				sourceFiber = sourceFiber.return;
			} while (null !== sourceFiber);
			return !1;
		}
		var SelectiveHydrationException = Error(formatProdErrorMessage(461));
		var didReceiveUpdate = !1;
		function reconcileChildren(current, workInProgress, nextChildren, renderLanes) {
			workInProgress.child = null === current ? mountChildFibers(workInProgress, null, nextChildren, renderLanes) : reconcileChildFibers(workInProgress, current.child, nextChildren, renderLanes);
		}
		function updateForwardRef(current, workInProgress, Component, nextProps, renderLanes) {
			Component = Component.render;
			var ref = workInProgress.ref;
			if ("ref" in nextProps) {
				var propsWithoutRef = {};
				for (var key in nextProps) "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
			} else propsWithoutRef = nextProps;
			prepareToReadContext(workInProgress);
			nextProps = renderWithHooks(current, workInProgress, Component, propsWithoutRef, ref, renderLanes);
			key = checkDidRenderIdHook();
			if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
			isHydrating && key && pushMaterializedTreeId(workInProgress);
			workInProgress.flags |= 1;
			reconcileChildren(current, workInProgress, nextProps, renderLanes);
			return workInProgress.child;
		}
		function updateMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
			if (null === current) {
				var type = Component.type;
				if ("function" === typeof type && !shouldConstruct(type) && void 0 === type.defaultProps && null === Component.compare) return workInProgress.tag = 15, workInProgress.type = type, updateSimpleMemoComponent(current, workInProgress, type, nextProps, renderLanes);
				current = createFiberFromTypeAndProps(Component.type, null, nextProps, workInProgress, workInProgress.mode, renderLanes);
				current.ref = workInProgress.ref;
				current.return = workInProgress;
				return workInProgress.child = current;
			}
			type = current.child;
			if (!checkScheduledUpdateOrContext(current, renderLanes)) {
				var prevProps = type.memoizedProps;
				Component = Component.compare;
				Component = null !== Component ? Component : shallowEqual;
				if (Component(prevProps, nextProps) && current.ref === workInProgress.ref) return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
			}
			workInProgress.flags |= 1;
			current = createWorkInProgress(type, nextProps);
			current.ref = workInProgress.ref;
			current.return = workInProgress;
			return workInProgress.child = current;
		}
		function updateSimpleMemoComponent(current, workInProgress, Component, nextProps, renderLanes) {
			if (null !== current) {
				var prevProps = current.memoizedProps;
				if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress.ref) if (didReceiveUpdate = !1, workInProgress.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes)) 0 !== (current.flags & 131072) && (didReceiveUpdate = !0);
				else return workInProgress.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
			}
			return updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes);
		}
		function updateOffscreenComponent(current, workInProgress, renderLanes, nextProps) {
			var nextChildren = nextProps.children, prevState = null !== current ? current.memoizedState : null;
			null === current && null === workInProgress.stateNode && (workInProgress.stateNode = {
				_visibility: 1,
				_pendingMarkers: null,
				_retryCache: null,
				_transitions: null
			});
			if ("hidden" === nextProps.mode) {
				if (0 !== (workInProgress.flags & 128)) {
					prevState = null !== prevState ? prevState.baseLanes | renderLanes : renderLanes;
					if (null !== current) {
						nextProps = workInProgress.child = current.child;
						for (nextChildren = 0; null !== nextProps;) nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
						nextProps = nextChildren & ~prevState;
					} else nextProps = 0, workInProgress.child = null;
					return deferHiddenOffscreenComponent(current, workInProgress, prevState, renderLanes, nextProps);
				}
				if (0 !== (renderLanes & 536870912)) workInProgress.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, null !== current && pushTransition(workInProgress, null !== prevState ? prevState.cachePool : null), null !== prevState ? pushHiddenContext(workInProgress, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress);
				else return nextProps = workInProgress.lanes = 536870912, deferHiddenOffscreenComponent(current, workInProgress, null !== prevState ? prevState.baseLanes | renderLanes : renderLanes, renderLanes, nextProps);
			} else null !== prevState ? (pushTransition(workInProgress, prevState.cachePool), pushHiddenContext(workInProgress, prevState), reuseSuspenseHandlerOnStack(), workInProgress.memoizedState = null) : (null !== current && pushTransition(workInProgress, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack());
			reconcileChildren(current, workInProgress, nextChildren, renderLanes);
			return workInProgress.child;
		}
		function bailoutOffscreenComponent(current, workInProgress) {
			null !== current && 22 === current.tag || null !== workInProgress.stateNode || (workInProgress.stateNode = {
				_visibility: 1,
				_pendingMarkers: null,
				_retryCache: null,
				_transitions: null
			});
			return workInProgress.sibling;
		}
		function deferHiddenOffscreenComponent(current, workInProgress, nextBaseLanes, renderLanes, remainingChildLanes) {
			var JSCompiler_inline_result = peekCacheFromPool();
			JSCompiler_inline_result = null === JSCompiler_inline_result ? null : {
				parent: CacheContext._currentValue,
				pool: JSCompiler_inline_result
			};
			workInProgress.memoizedState = {
				baseLanes: nextBaseLanes,
				cachePool: JSCompiler_inline_result
			};
			null !== current && pushTransition(workInProgress, null);
			reuseHiddenContextOnStack();
			pushOffscreenSuspenseHandler(workInProgress);
			null !== current && propagateParentContextChanges(current, workInProgress, renderLanes, !0);
			workInProgress.childLanes = remainingChildLanes;
			return null;
		}
		function mountActivityChildren(workInProgress, nextProps) {
			nextProps = mountWorkInProgressOffscreenFiber({
				mode: nextProps.mode,
				children: nextProps.children
			}, workInProgress.mode);
			nextProps.ref = workInProgress.ref;
			workInProgress.child = nextProps;
			nextProps.return = workInProgress;
			return nextProps;
		}
		function retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes) {
			reconcileChildFibers(workInProgress, current.child, null, renderLanes);
			current = mountActivityChildren(workInProgress, workInProgress.pendingProps);
			current.flags |= 2;
			popSuspenseHandler(workInProgress);
			workInProgress.memoizedState = null;
			return current;
		}
		function updateActivityComponent(current, workInProgress, renderLanes) {
			var nextProps = workInProgress.pendingProps, didSuspend = 0 !== (workInProgress.flags & 128);
			workInProgress.flags &= -129;
			if (null === current) {
				if (isHydrating) {
					if ("hidden" === nextProps.mode) return current = mountActivityChildren(workInProgress, nextProps), workInProgress.lanes = 536870912, current.memoizedState = {
						baseLanes: 0,
						cachePool: null
					}, bailoutOffscreenComponent(null, current);
					pushDehydratedActivitySuspenseHandler(workInProgress);
					(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" === current.data ? current : null, null !== current && (workInProgress.memoizedState = {
						dehydrated: current,
						treeContext: null !== treeContextProvider ? {
							id: treeContextId,
							overflow: treeContextOverflow
						} : null,
						retryLane: 536870912,
						hydrationErrors: null
					}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
					if (null === current) throw throwOnHydrationMismatch(workInProgress);
					workInProgress.lanes = 536870912;
					return null;
				}
				return mountActivityChildren(workInProgress, nextProps);
			}
			var prevState = current.memoizedState;
			if (null !== prevState) {
				var dehydrated = prevState.dehydrated;
				pushDehydratedActivitySuspenseHandler(workInProgress);
				if (didSuspend) if (workInProgress.flags & 256) workInProgress.flags &= -257, workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
				else if (null !== workInProgress.memoizedState) workInProgress.child = current.child, workInProgress.flags |= 128, workInProgress = null;
				else throw Error(formatProdErrorMessage(558));
				else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1), didSuspend = 0 !== (renderLanes & current.childLanes), didReceiveUpdate || didSuspend) {
					if (null === currentTreeHiddenStackCursor.current) {
						nextProps = workInProgressRoot;
						if (null !== nextProps && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes), 0 !== dehydrated && dehydrated !== prevState.retryLane)) throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
						renderDidSuspendDelayIfPossible();
					}
					workInProgress = retryActivityComponentWithoutHydrating(current, workInProgress, renderLanes);
				} else current = prevState.treeContext, nextHydratableInstance = getNextHydratable(dehydrated.nextSibling), hydrationParentFiber = workInProgress, isHydrating = !0, hydrationErrors = null, rootOrSingletonContext = !1, null !== current && restoreSuspendedTreeContext(workInProgress, current), workInProgress = mountActivityChildren(workInProgress, nextProps), workInProgress.flags |= 0x8001000;
				return workInProgress;
			}
			current = createWorkInProgress(current.child, {
				mode: nextProps.mode,
				children: nextProps.children
			});
			current.ref = workInProgress.ref;
			workInProgress.child = current;
			current.return = workInProgress;
			return current;
		}
		function markRef(current, workInProgress) {
			var ref = workInProgress.ref;
			if (null === ref) null !== current && null !== current.ref && (workInProgress.flags |= 4194816);
			else {
				if ("function" !== typeof ref && "object" !== typeof ref) throw Error(formatProdErrorMessage(284));
				if (null === current || current.ref !== ref) workInProgress.flags |= 4194816;
			}
		}
		function updateFunctionComponent(current, workInProgress, Component, nextProps, renderLanes) {
			prepareToReadContext(workInProgress);
			Component = renderWithHooks(current, workInProgress, Component, nextProps, void 0, renderLanes);
			nextProps = checkDidRenderIdHook();
			if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
			isHydrating && nextProps && pushMaterializedTreeId(workInProgress);
			workInProgress.flags |= 1;
			reconcileChildren(current, workInProgress, Component, renderLanes);
			return workInProgress.child;
		}
		function replayFunctionComponent(current, workInProgress, nextProps, Component, secondArg, renderLanes) {
			prepareToReadContext(workInProgress);
			workInProgress.updateQueue = null;
			nextProps = renderWithHooksAgain(workInProgress, Component, nextProps, secondArg);
			finishRenderingHooks(current);
			Component = checkDidRenderIdHook();
			if (null !== current && !didReceiveUpdate) return bailoutHooks(current, workInProgress, renderLanes), bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
			isHydrating && Component && pushMaterializedTreeId(workInProgress);
			workInProgress.flags |= 1;
			reconcileChildren(current, workInProgress, nextProps, renderLanes);
			return workInProgress.child;
		}
		function updateClassComponent(current, workInProgress, Component, nextProps, renderLanes) {
			prepareToReadContext(workInProgress);
			if (null === workInProgress.stateNode) {
				var context = emptyContextObject, contextType = Component.contextType;
				"object" === typeof contextType && null !== contextType && (context = readContext(contextType));
				context = new Component(nextProps, context);
				workInProgress.memoizedState = null !== context.state && void 0 !== context.state ? context.state : null;
				context.updater = classComponentUpdater;
				workInProgress.stateNode = context;
				context._reactInternals = workInProgress;
				context = workInProgress.stateNode;
				context.props = nextProps;
				context.state = workInProgress.memoizedState;
				context.refs = {};
				initializeUpdateQueue(workInProgress);
				contextType = Component.contextType;
				context.context = "object" === typeof contextType && null !== contextType ? readContext(contextType) : emptyContextObject;
				context.state = workInProgress.memoizedState;
				contextType = Component.getDerivedStateFromProps;
				"function" === typeof contextType && (applyDerivedStateFromProps(workInProgress, Component, contextType, nextProps), context.state = workInProgress.memoizedState);
				"function" === typeof Component.getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || (contextType = context.state, "function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress, nextProps, context, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress.memoizedState);
				"function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308);
				nextProps = !0;
			} else if (null === current) {
				context = workInProgress.stateNode;
				var unresolvedOldProps = workInProgress.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
				context.props = oldProps;
				var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
				contextType = emptyContextObject;
				"object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 && (contextType = readContext(contextType$jscomp$0));
				var getDerivedStateFromProps = Component.getDerivedStateFromProps;
				contextType$jscomp$0 = "function" === typeof getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate;
				unresolvedOldProps = workInProgress.pendingProps !== unresolvedOldProps;
				contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(workInProgress, context, nextProps, contextType);
				hasForceUpdate = !1;
				var oldState = workInProgress.memoizedState;
				context.state = oldState;
				processUpdateQueue(workInProgress, nextProps, context, renderLanes);
				suspendIfUpdateReadFromEntangledAsyncAction();
				oldContext = workInProgress.memoizedState;
				unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? ("function" === typeof getDerivedStateFromProps && (applyDerivedStateFromProps(workInProgress, Component, getDerivedStateFromProps, nextProps), oldContext = workInProgress.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, oldProps, nextProps, oldState, oldContext, contextType)) ? (contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || ("function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount()), "function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308)) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : ("function" === typeof context.componentDidMount && (workInProgress.flags |= 4194308), nextProps = !1);
			} else {
				context = workInProgress.stateNode;
				cloneUpdateQueue(current, workInProgress);
				contextType = workInProgress.memoizedProps;
				contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
				context.props = contextType$jscomp$0;
				getDerivedStateFromProps = workInProgress.pendingProps;
				oldState = context.context;
				oldContext = Component.contextType;
				oldProps = emptyContextObject;
				"object" === typeof oldContext && null !== oldContext && (oldProps = readContext(oldContext));
				unresolvedOldProps = Component.getDerivedStateFromProps;
				(oldContext = "function" === typeof unresolvedOldProps || "function" === typeof context.getSnapshotBeforeUpdate) || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(workInProgress, context, nextProps, oldProps);
				hasForceUpdate = !1;
				oldState = workInProgress.memoizedState;
				context.state = oldState;
				processUpdateQueue(workInProgress, nextProps, context, renderLanes);
				suspendIfUpdateReadFromEntangledAsyncAction();
				var newState = workInProgress.memoizedState;
				contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies) ? ("function" === typeof unresolvedOldProps && (applyDerivedStateFromProps(workInProgress, Component, unresolvedOldProps, nextProps), newState = workInProgress.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(workInProgress, Component, contextType$jscomp$0, nextProps, oldState, newState, oldProps) || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies)) ? (oldContext || "function" !== typeof context.UNSAFE_componentWillUpdate && "function" !== typeof context.componentWillUpdate || ("function" === typeof context.componentWillUpdate && context.componentWillUpdate(nextProps, newState, oldProps), "function" === typeof context.UNSAFE_componentWillUpdate && context.UNSAFE_componentWillUpdate(nextProps, newState, oldProps)), "function" === typeof context.componentDidUpdate && (workInProgress.flags |= 4), "function" === typeof context.getSnapshotBeforeUpdate && (workInProgress.flags |= 1024)) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), workInProgress.memoizedProps = nextProps, workInProgress.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress.flags |= 1024), nextProps = !1);
			}
			context = nextProps;
			markRef(current, workInProgress);
			nextProps = 0 !== (workInProgress.flags & 128);
			context || nextProps ? (context = workInProgress.stateNode, Component = nextProps && "function" !== typeof Component.getDerivedStateFromError ? null : context.render(), workInProgress.flags |= 1, null !== current && nextProps ? (workInProgress.child = reconcileChildFibers(workInProgress, current.child, null, renderLanes), workInProgress.child = reconcileChildFibers(workInProgress, null, Component, renderLanes)) : reconcileChildren(current, workInProgress, Component, renderLanes), workInProgress.memoizedState = context.state, current = workInProgress.child) : current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
			return current;
		}
		function mountHostRootWithoutHydrating(current, workInProgress, nextChildren, renderLanes) {
			resetHydrationState();
			workInProgress.flags |= 256;
			reconcileChildren(current, workInProgress, nextChildren, renderLanes);
			return workInProgress.child;
		}
		var SUSPENDED_MARKER = {
			dehydrated: null,
			treeContext: null,
			retryLane: 0,
			hydrationErrors: null
		};
		function mountSuspenseOffscreenState(renderLanes) {
			return {
				baseLanes: renderLanes,
				cachePool: getSuspendedCache()
			};
		}
		function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes) {
			current = null !== current ? current.childLanes & ~renderLanes : 0;
			primaryTreeDidDefer && (current |= workInProgressDeferredLane);
			return current;
		}
		function updateSuspenseComponent(current, workInProgress, renderLanes) {
			var nextProps = workInProgress.pendingProps, showFallback = !1, didSuspend = 0 !== (workInProgress.flags & 128), JSCompiler_temp;
			(JSCompiler_temp = didSuspend) || (JSCompiler_temp = null !== current && null === current.memoizedState ? !1 : 0 !== (suspenseStackCursor.current & 2));
			JSCompiler_temp && (showFallback = !0, workInProgress.flags &= -129);
			JSCompiler_temp = 0 !== (workInProgress.flags & 32);
			workInProgress.flags &= -33;
			if (null === current) {
				if (isHydrating) {
					showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress) : reuseSuspenseHandlerOnStack();
					(current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(current, rootOrSingletonContext), current = null !== current && "&" !== current.data ? current : null, null !== current && (workInProgress.memoizedState = {
						dehydrated: current,
						treeContext: null !== treeContextProvider ? {
							id: treeContextId,
							overflow: treeContextOverflow
						} : null,
						retryLane: 536870912,
						hydrationErrors: null
					}, renderLanes = createFiberFromDehydratedFragment(current), renderLanes.return = workInProgress, workInProgress.child = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null)) : current = null;
					if (null === current) throw throwOnHydrationMismatch(workInProgress);
					isSuspenseInstanceFallback(current) ? workInProgress.lanes = 32 : workInProgress.lanes = 536870912;
					return null;
				}
				didSuspend = nextProps.children;
				nextProps = nextProps.fallback;
				if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = workInProgress.mode, didSuspend = mountWorkInProgressOffscreenFiber({
					mode: "hidden",
					children: didSuspend
				}, showFallback), nextProps = createFiberFromFragment(nextProps, showFallback, renderLanes, null), didSuspend.return = workInProgress, nextProps.return = workInProgress, didSuspend.sibling = nextProps, workInProgress.child = didSuspend, nextProps = workInProgress.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes), nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
				pushPrimaryTreeSuspenseHandler(workInProgress);
				return mountSuspensePrimaryChildren(workInProgress, didSuspend);
			}
			var prevState = current.memoizedState;
			if (null !== prevState) {
				var dehydrated$96 = prevState.dehydrated;
				if (null !== dehydrated$96) return updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, JSCompiler_temp, nextProps, dehydrated$96, prevState, renderLanes);
			}
			if (showFallback) return reuseSuspenseHandlerOnStack(), showFallback = nextProps.fallback, didSuspend = workInProgress.mode, prevState = current.child, dehydrated$96 = prevState.sibling, nextProps = createWorkInProgress(prevState, {
				mode: "hidden",
				children: nextProps.children
			}), nextProps.subtreeFlags = prevState.subtreeFlags & 0x47f00000, null !== dehydrated$96 ? showFallback = createWorkInProgress(dehydrated$96, showFallback) : (showFallback = createFiberFromFragment(showFallback, didSuspend, renderLanes, null), showFallback.flags |= 2), showFallback.return = workInProgress, nextProps.return = workInProgress, nextProps.sibling = showFallback, workInProgress.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress.child, showFallback = current.child.memoizedState, null === showFallback ? showFallback = mountSuspenseOffscreenState(renderLanes) : (didSuspend = showFallback.cachePool, null !== didSuspend ? (prevState = CacheContext._currentValue, didSuspend = didSuspend.parent !== prevState ? {
				parent: prevState,
				pool: prevState
			} : didSuspend) : didSuspend = getSuspendedCache(), showFallback = {
				baseLanes: showFallback.baseLanes | renderLanes,
				cachePool: didSuspend
			}), nextProps.memoizedState = showFallback, nextProps.childLanes = getRemainingWorkInPrimaryTree(current, JSCompiler_temp, renderLanes), workInProgress.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps);
			pushPrimaryTreeSuspenseHandler(workInProgress);
			renderLanes = current.child;
			current = renderLanes.sibling;
			renderLanes = createWorkInProgress(renderLanes, {
				mode: "visible",
				children: nextProps.children
			});
			renderLanes.return = workInProgress;
			renderLanes.sibling = null;
			null !== current && (JSCompiler_temp = workInProgress.deletions, null === JSCompiler_temp ? (workInProgress.deletions = [current], workInProgress.flags |= 16) : JSCompiler_temp.push(current));
			workInProgress.child = renderLanes;
			workInProgress.memoizedState = null;
			return renderLanes;
		}
		function mountSuspensePrimaryChildren(workInProgress, primaryChildren) {
			primaryChildren = mountWorkInProgressOffscreenFiber({
				mode: "visible",
				children: primaryChildren
			}, workInProgress.mode);
			primaryChildren.return = workInProgress;
			return workInProgress.child = primaryChildren;
		}
		function mountWorkInProgressOffscreenFiber(offscreenProps, mode) {
			offscreenProps = createFiberImplClass(22, offscreenProps, null, mode);
			offscreenProps.lanes = 0;
			return offscreenProps;
		}
		function retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes) {
			reconcileChildFibers(workInProgress, current.child, null, renderLanes);
			current = mountSuspensePrimaryChildren(workInProgress, workInProgress.pendingProps.children);
			current.flags |= 2;
			workInProgress.memoizedState = null;
			return current;
		}
		function updateDehydratedSuspenseComponent(current, workInProgress, didSuspend, didPrimaryChildrenDefer, nextProps, suspenseInstance, suspenseState, renderLanes) {
			if (didSuspend) {
				if (workInProgress.flags & 256) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags &= -257, retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
				if (null !== workInProgress.memoizedState) return reuseSuspenseHandlerOnStack(), workInProgress.child = current.child, workInProgress.flags |= 128, null;
				reuseSuspenseHandlerOnStack();
				suspenseInstance = nextProps.fallback;
				suspenseState = workInProgress.mode;
				nextProps = mountWorkInProgressOffscreenFiber({
					mode: "visible",
					children: nextProps.children
				}, suspenseState);
				suspenseInstance = createFiberFromFragment(suspenseInstance, suspenseState, renderLanes, null);
				suspenseInstance.flags |= 2;
				nextProps.return = workInProgress;
				suspenseInstance.return = workInProgress;
				nextProps.sibling = suspenseInstance;
				workInProgress.child = nextProps;
				reconcileChildFibers(workInProgress, current.child, null, renderLanes);
				nextProps = workInProgress.child;
				nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes);
				nextProps.childLanes = getRemainingWorkInPrimaryTree(current, didPrimaryChildrenDefer, renderLanes);
				workInProgress.memoizedState = SUSPENDED_MARKER;
				return bailoutOffscreenComponent(null, nextProps);
			}
			pushPrimaryTreeSuspenseHandler(workInProgress);
			if (isSuspenseInstanceFallback(suspenseInstance)) {
				didPrimaryChildrenDefer = suspenseInstance.nextSibling && suspenseInstance.nextSibling.dataset;
				if (didPrimaryChildrenDefer) var digest = didPrimaryChildrenDefer.dgst;
				didPrimaryChildrenDefer = digest;
				"" !== didPrimaryChildrenDefer && (nextProps = Error(formatProdErrorMessage(419)), nextProps.stack = "", nextProps.digest = didPrimaryChildrenDefer, queueHydrationError({
					value: nextProps,
					source: null,
					stack: null
				}));
				return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			}
			didReceiveUpdate || propagateParentContextChanges(current, workInProgress, renderLanes, !1);
			didPrimaryChildrenDefer = 0 !== (renderLanes & current.childLanes);
			if (didReceiveUpdate || didPrimaryChildrenDefer) {
				if (null !== currentTreeHiddenStackCursor.current) return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
				didPrimaryChildrenDefer = workInProgressRoot;
				if (null !== didPrimaryChildrenDefer && (nextProps = getBumpedLaneForHydration(didPrimaryChildrenDefer, renderLanes), 0 !== nextProps && nextProps !== suspenseState.retryLane)) throw suspenseState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(didPrimaryChildrenDefer, current, nextProps), SelectiveHydrationException;
				isSuspenseInstancePending(suspenseInstance) || renderDidSuspendDelayIfPossible();
				return retrySuspenseComponentWithoutHydrating(current, workInProgress, renderLanes);
			}
			if (isSuspenseInstancePending(suspenseInstance)) return workInProgress.flags |= 192, workInProgress.child = current.child, null;
			current = suspenseState.treeContext;
			nextHydratableInstance = getNextHydratable(suspenseInstance.nextSibling);
			hydrationParentFiber = workInProgress;
			isHydrating = !0;
			hydrationErrors = null;
			rootOrSingletonContext = !1;
			null !== current && restoreSuspendedTreeContext(workInProgress, current);
			workInProgress = mountSuspensePrimaryChildren(workInProgress, nextProps.children);
			workInProgress.flags |= 0x8001000;
			return workInProgress;
		}
		function scheduleSuspenseWorkOnFiber(fiber, renderLanes, propagationRoot) {
			fiber.lanes |= renderLanes;
			var alternate = fiber.alternate;
			null !== alternate && (alternate.lanes |= renderLanes);
			scheduleContextWorkOnParentPath(fiber.return, renderLanes, propagationRoot);
		}
		function findLastContentRow(firstChild) {
			for (var lastContentRow = null; null !== firstChild;) {
				var currentRow = firstChild.alternate;
				null !== currentRow && null === findFirstSuspended(currentRow) && (lastContentRow = firstChild);
				firstChild = firstChild.sibling;
			}
			return lastContentRow;
		}
		function initSuspenseListRenderState(workInProgress, isBackwards, tail, lastContentRow, tailMode, treeForkCount) {
			var renderState = workInProgress.memoizedState;
			null === renderState ? workInProgress.memoizedState = {
				isBackwards,
				rendering: null,
				renderingStartTime: 0,
				last: lastContentRow,
				tail,
				tailMode,
				treeForkCount
			} : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount);
		}
		function reverseChildren(fiber) {
			var row = fiber.child;
			for (fiber.child = null; null !== row;) {
				var nextRow = row.sibling;
				row.sibling = fiber.child;
				fiber.child = row;
				row = nextRow;
			}
		}
		function updateSuspenseListComponent(current, workInProgress, renderLanes) {
			var nextProps = workInProgress.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
			nextProps = nextProps.children;
			var suspenseContext = suspenseStackCursor.current;
			if (workInProgress.flags & 128) return pushSuspenseListContext(workInProgress, suspenseContext), null;
			var shouldForceFallback = 0 !== (suspenseContext & 2);
			shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress.flags |= 128) : suspenseContext &= 1;
			pushSuspenseListContext(workInProgress, suspenseContext);
			"backwards" === revealOrder && null !== current ? (reverseChildren(current), reconcileChildren(current, workInProgress, nextProps, renderLanes), reverseChildren(current)) : reconcileChildren(current, workInProgress, nextProps, renderLanes);
			nextProps = isHydrating ? treeForkCount : 0;
			if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128)) a: for (current = workInProgress.child; null !== current;) {
				if (13 === current.tag) null !== current.memoizedState && scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
				else if (19 === current.tag) scheduleSuspenseWorkOnFiber(current, renderLanes, workInProgress);
				else if (null !== current.child) {
					current.child.return = current;
					current = current.child;
					continue;
				}
				if (current === workInProgress) break a;
				for (; null === current.sibling;) {
					if (null === current.return || current.return === workInProgress) break a;
					current = current.return;
				}
				current.sibling.return = current.return;
				current = current.sibling;
			}
			switch (revealOrder) {
				case "backwards":
					renderLanes = findLastContentRow(workInProgress.child);
					null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null, reverseChildren(workInProgress));
					initSuspenseListRenderState(workInProgress, !0, revealOrder, null, tailMode, nextProps);
					break;
				case "unstable_legacy-backwards":
					renderLanes = null;
					revealOrder = workInProgress.child;
					for (workInProgress.child = null; null !== revealOrder;) {
						current = revealOrder.alternate;
						if (null !== current && null === findFirstSuspended(current)) {
							workInProgress.child = revealOrder;
							break;
						}
						current = revealOrder.sibling;
						revealOrder.sibling = renderLanes;
						renderLanes = revealOrder;
						revealOrder = current;
					}
					initSuspenseListRenderState(workInProgress, !0, renderLanes, null, tailMode, nextProps);
					break;
				case "together":
					initSuspenseListRenderState(workInProgress, !1, null, null, void 0, nextProps);
					break;
				case "independent":
					workInProgress.memoizedState = null;
					break;
				default: renderLanes = findLastContentRow(workInProgress.child), null === renderLanes ? (revealOrder = workInProgress.child, workInProgress.child = null) : (revealOrder = renderLanes.sibling, renderLanes.sibling = null), initSuspenseListRenderState(workInProgress, !1, revealOrder, renderLanes, tailMode, nextProps);
			}
			return workInProgress.child;
		}
		function updateContextProvider(current, workInProgress, renderLanes) {
			var newProps = workInProgress.pendingProps;
			pushProvider(workInProgress, workInProgress.type, newProps.value);
			reconcileChildren(current, workInProgress, newProps.children, renderLanes);
			return workInProgress.child;
		}
		function bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes) {
			null !== current && (workInProgress.dependencies = current.dependencies);
			workInProgressRootSkippedLanes |= workInProgress.lanes;
			if (0 === (renderLanes & workInProgress.childLanes)) if (null !== current) {
				if (propagateParentContextChanges(current, workInProgress, renderLanes, !1), 0 === (renderLanes & workInProgress.childLanes)) return null;
			} else return null;
			if (null !== current && workInProgress.child !== current.child) throw Error(formatProdErrorMessage(153));
			if (null !== workInProgress.child) {
				current = workInProgress.child;
				renderLanes = createWorkInProgress(current, current.pendingProps);
				workInProgress.child = renderLanes;
				for (renderLanes.return = workInProgress; null !== current.sibling;) current = current.sibling, renderLanes = renderLanes.sibling = createWorkInProgress(current, current.pendingProps), renderLanes.return = workInProgress;
				renderLanes.sibling = null;
			}
			return workInProgress.child;
		}
		function checkScheduledUpdateOrContext(current, renderLanes) {
			if (0 !== (current.lanes & renderLanes)) return !0;
			current = current.dependencies;
			return null !== current && checkIfContextChanged(current) ? !0 : !1;
		}
		function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes) {
			switch (workInProgress.tag) {
				case 3:
					pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
					pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
					resetHydrationState();
					break;
				case 27:
				case 5:
					pushHostContext(workInProgress);
					break;
				case 4:
					pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
					break;
				case 10:
					pushProvider(workInProgress, workInProgress.type, workInProgress.memoizedProps.value);
					break;
				case 31:
					if (null !== workInProgress.memoizedState) return workInProgress.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress), null;
					break;
				case 13:
					var state$108 = workInProgress.memoizedState;
					if (null !== state$108) {
						if (null !== state$108.dehydrated) return pushPrimaryTreeSuspenseHandler(workInProgress), workInProgress.flags |= 128, null;
						state$108 = propagateParentContextChanges(current, workInProgress, renderLanes, !1);
						var primaryChildLanes = workInProgress.child.childLanes;
						if (state$108 || 0 !== (renderLanes & primaryChildLanes)) return updateSuspenseComponent(current, workInProgress, renderLanes);
						pushPrimaryTreeSuspenseHandler(workInProgress);
						current = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
						return null !== current ? current.sibling : null;
					}
					pushPrimaryTreeSuspenseHandler(workInProgress);
					break;
				case 19:
					if (workInProgress.flags & 128) return updateSuspenseListComponent(current, workInProgress, renderLanes);
					primaryChildLanes = 0 !== (current.flags & 128);
					state$108 = 0 !== (renderLanes & workInProgress.childLanes);
					state$108 || (propagateParentContextChanges(current, workInProgress, renderLanes, !1), state$108 = 0 !== (renderLanes & workInProgress.childLanes));
					if (primaryChildLanes) {
						if (state$108) return updateSuspenseListComponent(current, workInProgress, renderLanes);
						workInProgress.flags |= 128;
					}
					primaryChildLanes = workInProgress.memoizedState;
					null !== primaryChildLanes && (primaryChildLanes.rendering = null, primaryChildLanes.tail = null, primaryChildLanes.lastEffect = null);
					pushSuspenseListContext(workInProgress, suspenseStackCursor.current);
					if (state$108) break;
					else return null;
				case 22: return workInProgress.lanes = 0, updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
				case 24: pushProvider(workInProgress, CacheContext, current.memoizedState.cache);
			}
			return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
		}
		function beginWork(current, workInProgress, renderLanes) {
			if (null !== current) if (current.memoizedProps !== workInProgress.pendingProps) didReceiveUpdate = !0;
			else {
				if (!checkScheduledUpdateOrContext(current, renderLanes) && 0 === (workInProgress.flags & 128)) return didReceiveUpdate = !1, attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress, renderLanes);
				didReceiveUpdate = 0 !== (current.flags & 131072) ? !0 : !1;
			}
			else didReceiveUpdate = !1, isHydrating && 0 !== (workInProgress.flags & 1048576) && pushTreeId(workInProgress, treeForkCount, workInProgress.index);
			workInProgress.lanes = 0;
			switch (workInProgress.tag) {
				case 16:
					a: {
						var props = workInProgress.pendingProps;
						current = resolveLazy(workInProgress.elementType);
						workInProgress.type = current;
						if ("function" === typeof current) shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress.tag = 1, workInProgress = updateClassComponent(null, workInProgress, current, props, renderLanes)) : (workInProgress.tag = 0, workInProgress = updateFunctionComponent(null, workInProgress, current, props, renderLanes));
						else {
							if (void 0 !== current && null !== current) {
								var $$typeof = current.$$typeof;
								if ($$typeof === REACT_FORWARD_REF_TYPE) {
									workInProgress.tag = 11;
									workInProgress = updateForwardRef(null, workInProgress, current, props, renderLanes);
									break a;
								} else if ($$typeof === REACT_MEMO_TYPE) {
									workInProgress.tag = 14;
									workInProgress = updateMemoComponent(null, workInProgress, current, props, renderLanes);
									break a;
								} else if ($$typeof === REACT_CONTEXT_TYPE) {
									workInProgress.tag = 10;
									workInProgress.type = current;
									workInProgress = updateContextProvider(null, workInProgress, renderLanes);
									break a;
								}
							}
							workInProgress = getComponentNameFromType(current) || current;
							throw Error(formatProdErrorMessage(306, workInProgress, ""));
						}
					}
					return workInProgress;
				case 0: return updateFunctionComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
				case 1: return props = workInProgress.type, $$typeof = resolveClassComponentProps(props, workInProgress.pendingProps), updateClassComponent(current, workInProgress, props, $$typeof, renderLanes);
				case 3:
					a: {
						pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo);
						if (null === current) throw Error(formatProdErrorMessage(387));
						props = workInProgress.pendingProps;
						var prevState = workInProgress.memoizedState;
						$$typeof = prevState.element;
						cloneUpdateQueue(current, workInProgress);
						processUpdateQueue(workInProgress, props, null, renderLanes);
						var nextState = workInProgress.memoizedState;
						props = nextState.cache;
						pushProvider(workInProgress, CacheContext, props);
						props !== prevState.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0);
						suspendIfUpdateReadFromEntangledAsyncAction();
						props = nextState.element;
						if (prevState.isDehydrated) if (prevState = {
							element: props,
							isDehydrated: !1,
							cache: nextState.cache
						}, workInProgress.updateQueue.baseState = prevState, workInProgress.memoizedState = prevState, workInProgress.flags & 256) {
							workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
							break a;
						} else if (props !== $$typeof) {
							$$typeof = createCapturedValueAtFiber(Error(formatProdErrorMessage(424)), workInProgress);
							queueHydrationError($$typeof);
							workInProgress = mountHostRootWithoutHydrating(current, workInProgress, props, renderLanes);
							break a;
						} else {
							current = workInProgress.stateNode.containerInfo;
							switch (current.nodeType) {
								case 9:
									current = current.body;
									break;
								default: current = "HTML" === current.nodeName ? current.ownerDocument.body : current;
							}
							nextHydratableInstance = getNextHydratable(current.firstChild);
							hydrationParentFiber = workInProgress;
							isHydrating = !0;
							hydrationErrors = null;
							rootOrSingletonContext = !0;
							renderLanes = mountChildFibers(workInProgress, null, props, renderLanes);
							for (workInProgress.child = renderLanes; renderLanes;) renderLanes.flags = renderLanes.flags & -3 | 0x8001000, renderLanes = renderLanes.sibling;
						}
						else {
							resetHydrationState();
							if (props === $$typeof) {
								workInProgress = bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
								break a;
							}
							reconcileChildren(current, workInProgress, props, renderLanes);
						}
						workInProgress = workInProgress.child;
					}
					return workInProgress;
				case 26: return markRef(current, workInProgress), null === current ? (renderLanes = getResource(workInProgress.type, null, workInProgress.pendingProps, null)) ? workInProgress.memoizedState = renderLanes : isHydrating || (workInProgress.stateNode = createHoistableInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current, workInProgress)) : workInProgress.memoizedState = getResource(workInProgress.type, current.memoizedProps, workInProgress.pendingProps, current.memoizedState), null;
				case 27: return pushHostContext(workInProgress), null === current && isHydrating && (props = workInProgress.stateNode = resolveSingletonInstance(workInProgress.type, workInProgress.pendingProps, rootInstanceStackCursor.current), hydrationParentFiber = workInProgress, rootOrSingletonContext = !0, $$typeof = nextHydratableInstance, isSingletonScope(workInProgress.type) ? (previousHydratableOnEnteringScopedSingleton = $$typeof, nextHydratableInstance = getNextHydratable(props.firstChild)) : nextHydratableInstance = $$typeof), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), markRef(current, workInProgress), null === current && (workInProgress.flags |= 4194304), workInProgress.child;
				case 5:
					if (null === current && isHydrating) {
						if ($$typeof = props = nextHydratableInstance) props = canHydrateInstance(props, workInProgress.type, workInProgress.pendingProps, rootOrSingletonContext), null !== props ? (workInProgress.stateNode = props, hydrationParentFiber = workInProgress, nextHydratableInstance = getNextHydratable(props.firstChild), rootOrSingletonContext = !1, $$typeof = !0) : $$typeof = !1;
						$$typeof || throwOnHydrationMismatch(workInProgress);
					}
					pushHostContext(workInProgress);
					$$typeof = workInProgress.type;
					prevState = workInProgress.pendingProps;
					nextState = null !== current ? current.memoizedProps : null;
					props = prevState.children;
					shouldSetTextContent($$typeof, prevState) ? props = null : null !== nextState && shouldSetTextContent($$typeof, nextState) && (workInProgress.flags |= 32);
					null !== workInProgress.memoizedState && ($$typeof = renderWithHooks(current, workInProgress, TransitionAwareHostComponent, null, null, renderLanes), HostTransitionContext._currentValue = $$typeof);
					markRef(current, workInProgress);
					reconcileChildren(current, workInProgress, props, renderLanes);
					return workInProgress.child;
				case 6:
					if (null === current && isHydrating) {
						if (current = renderLanes = nextHydratableInstance) renderLanes = canHydrateTextInstance(renderLanes, workInProgress.pendingProps, rootOrSingletonContext), null !== renderLanes ? (workInProgress.stateNode = renderLanes, hydrationParentFiber = workInProgress, nextHydratableInstance = null, current = !0) : current = !1;
						current || throwOnHydrationMismatch(workInProgress);
					}
					return null;
				case 13: return updateSuspenseComponent(current, workInProgress, renderLanes);
				case 4: return pushHostContainer(workInProgress, workInProgress.stateNode.containerInfo), props = workInProgress.pendingProps, null === current ? workInProgress.child = reconcileChildFibers(workInProgress, null, props, renderLanes) : reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
				case 11: return updateForwardRef(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
				case 7: return props = workInProgress.pendingProps, markRef(current, workInProgress), reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
				case 8: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
				case 12: return reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
				case 10: return updateContextProvider(current, workInProgress, renderLanes);
				case 9: return $$typeof = workInProgress.type._context, props = workInProgress.pendingProps.children, prepareToReadContext(workInProgress), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress.flags |= 1, reconcileChildren(current, workInProgress, props, renderLanes), workInProgress.child;
				case 14: return updateMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
				case 15: return updateSimpleMemoComponent(current, workInProgress, workInProgress.type, workInProgress.pendingProps, renderLanes);
				case 19: return updateSuspenseListComponent(current, workInProgress, renderLanes);
				case 31: return updateActivityComponent(current, workInProgress, renderLanes);
				case 22: return updateOffscreenComponent(current, workInProgress, renderLanes, workInProgress.pendingProps);
				case 24: return prepareToReadContext(workInProgress), props = readContext(CacheContext), null === current ? ($$typeof = peekCacheFromPool(), null === $$typeof && ($$typeof = workInProgressRoot, prevState = createCache(), $$typeof.pooledCache = prevState, prevState.refCount++, null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes), $$typeof = prevState), workInProgress.memoizedState = {
					parent: props,
					cache: $$typeof
				}, initializeUpdateQueue(workInProgress), pushProvider(workInProgress, CacheContext, $$typeof)) : (0 !== (current.lanes & renderLanes) && (cloneUpdateQueue(current, workInProgress), processUpdateQueue(workInProgress, null, null, renderLanes), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, prevState = workInProgress.memoizedState, $$typeof.parent !== props ? ($$typeof = {
					parent: props,
					cache: props
				}, workInProgress.memoizedState = $$typeof, 0 === workInProgress.lanes && (workInProgress.memoizedState = workInProgress.updateQueue.baseState = $$typeof), pushProvider(workInProgress, CacheContext, props)) : (props = prevState.cache, pushProvider(workInProgress, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(workInProgress, [CacheContext], renderLanes, !0))), reconcileChildren(current, workInProgress, workInProgress.pendingProps.children, renderLanes), workInProgress.child;
				case 30: return null === workInProgress.stateNode && (workInProgress.stateNode = {
					autoName: null,
					paired: null,
					clones: null,
					ref: null
				}), props = workInProgress.pendingProps, null != props.name && "auto" !== props.name ? workInProgress.flags |= null === current ? 18882560 : 18874368 : isHydrating && pushMaterializedTreeId(workInProgress), null !== current && current.memoizedProps.name !== props.name ? workInProgress.flags |= 4194816 : markRef(current, workInProgress), reconcileChildren(current, workInProgress, props.children, renderLanes), workInProgress.child;
				case 29: throw workInProgress.pendingProps;
			}
			throw Error(formatProdErrorMessage(156, workInProgress.tag));
		}
		function markUpdate(workInProgress) {
			workInProgress.flags |= 4;
		}
		function preloadInstanceAndSuspendIfNeeded(workInProgress, type, oldProps, newProps, renderLanes) {
			var JSCompiler_temp;
			if (JSCompiler_temp = 0 !== (workInProgress.mode & 32)) JSCompiler_temp = null === oldProps ? maySuspendCommit(type, newProps) : maySuspendCommit(type, newProps) && (newProps.src !== oldProps.src || newProps.srcSet !== oldProps.srcSet);
			if (JSCompiler_temp) {
				if (workInProgress.flags |= 16777216, (renderLanes & 335544128) === renderLanes) if (workInProgress.stateNode.complete) workInProgress.flags |= 8192;
				else if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
				else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
			} else workInProgress.flags &= -16777217;
		}
		function preloadResourceAndSuspendIfNeeded(workInProgress, resource) {
			if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4)) workInProgress.flags &= -16777217;
			else if (workInProgress.flags |= 16777216, !preloadResource(resource)) if (shouldRemainOnPreviousScreen()) workInProgress.flags |= 8192;
			else throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
		}
		function scheduleRetryEffect(workInProgress, retryQueue) {
			null !== retryQueue && (workInProgress.flags |= 4);
			workInProgress.flags & 16384 && (retryQueue = 22 !== workInProgress.tag ? claimNextRetryLane() : 536870912, workInProgress.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
		}
		function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
			if (!isHydrating) switch (renderState.tailMode) {
				case "visible": break;
				case "collapsed":
					for (var tailNode = renderState.tail, lastTailNode = null; null !== tailNode;) null !== tailNode.alternate && (lastTailNode = tailNode), tailNode = tailNode.sibling;
					null === lastTailNode ? hasRenderedATailFallback || null === renderState.tail ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode.sibling = null;
					break;
				default:
					hasRenderedATailFallback = renderState.tail;
					for (tailNode = null; null !== hasRenderedATailFallback;) null !== hasRenderedATailFallback.alternate && (tailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
					null === tailNode ? renderState.tail = null : tailNode.sibling = null;
			}
		}
		function bubbleProperties(completedWork) {
			var didBailout = null !== completedWork.alternate && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
			if (didBailout) for (var child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags & 0x47f00000, subtreeFlags |= child$113.flags & 0x47f00000, child$113.return = completedWork, child$113 = child$113.sibling;
			else for (child$113 = completedWork.child; null !== child$113;) newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags, subtreeFlags |= child$113.flags, child$113.return = completedWork, child$113 = child$113.sibling;
			completedWork.subtreeFlags |= subtreeFlags;
			completedWork.childLanes = newChildLanes;
			return didBailout;
		}
		function completeWork(current, workInProgress, renderLanes) {
			var newProps = workInProgress.pendingProps;
			popTreeContext(workInProgress);
			switch (workInProgress.tag) {
				case 16:
				case 15:
				case 0:
				case 11:
				case 7:
				case 8:
				case 12:
				case 9:
				case 14: return bubbleProperties(workInProgress), null;
				case 1: return bubbleProperties(workInProgress), null;
				case 3:
					renderLanes = workInProgress.stateNode;
					newProps = null;
					null !== current && (newProps = current.memoizedState.cache);
					workInProgress.memoizedState.cache !== newProps && (workInProgress.flags |= 2048);
					popProvider(CacheContext);
					popHostContainer();
					renderLanes.pendingContext && (renderLanes.context = renderLanes.pendingContext, renderLanes.pendingContext = null);
					if (null === current || null === current.child) popHydrationState(workInProgress) ? markUpdate(workInProgress) : null === current || current.memoizedState.isDehydrated && 0 === (workInProgress.flags & 256) || (workInProgress.flags |= 1024, upgradeHydrationErrorsToRecoverable());
					bubbleProperties(workInProgress);
					return null;
				case 26:
					var type = workInProgress.type, nextResource = workInProgress.memoizedState;
					null === current ? (markUpdate(workInProgress), null !== nextResource ? (bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, null, newProps, renderLanes))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress), bubbleProperties(workInProgress), preloadResourceAndSuspendIfNeeded(workInProgress, nextResource)) : (bubbleProperties(workInProgress), workInProgress.flags &= -16777217) : (current = current.memoizedProps, current !== newProps && markUpdate(workInProgress), bubbleProperties(workInProgress), preloadInstanceAndSuspendIfNeeded(workInProgress, type, current, newProps, renderLanes));
					return null;
				case 27:
					popHostContext(workInProgress);
					renderLanes = rootInstanceStackCursor.current;
					type = workInProgress.type;
					if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
					else {
						if (!newProps) {
							if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
							bubbleProperties(workInProgress);
							workInProgress.subtreeFlags &= -33554433;
							return null;
						}
						current = contextStackCursor.current;
						popHydrationState(workInProgress) ? prepareToHydrateHostInstance(workInProgress, current) : (current = resolveSingletonInstance(type, newProps, renderLanes), workInProgress.stateNode = current, markUpdate(workInProgress));
					}
					bubbleProperties(workInProgress);
					workInProgress.subtreeFlags &= -33554433;
					return null;
				case 5:
					popHostContext(workInProgress);
					type = workInProgress.type;
					if (null !== current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
					else {
						if (!newProps) {
							if (null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
							bubbleProperties(workInProgress);
							workInProgress.subtreeFlags &= -33554433;
							return null;
						}
						nextResource = contextStackCursor.current;
						if (popHydrationState(workInProgress)) prepareToHydrateHostInstance(workInProgress, nextResource);
						else {
							var ownerDocument = getOwnerDocumentFromRootContainer(rootInstanceStackCursor.current);
							switch (nextResource) {
								case 1:
									nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
									break;
								case 2:
									nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
									break;
								default: switch (type) {
									case "svg":
										nextResource = ownerDocument.createElementNS("http://www.w3.org/2000/svg", type);
										break;
									case "math":
										nextResource = ownerDocument.createElementNS("http://www.w3.org/1998/Math/MathML", type);
										break;
									case "script":
										nextResource = ownerDocument.createElement("div");
										nextResource.innerHTML = "<script><\/script>";
										nextResource = nextResource.removeChild(nextResource.firstChild);
										break;
									case "select":
										nextResource = "string" === typeof newProps.is ? ownerDocument.createElement("select", { is: newProps.is }) : ownerDocument.createElement("select");
										newProps.multiple ? nextResource.multiple = !0 : newProps.size && (nextResource.size = newProps.size);
										break;
									default: nextResource = "string" === typeof newProps.is ? ownerDocument.createElement(type, { is: newProps.is }) : ownerDocument.createElement(type);
								}
							}
							nextResource[internalInstanceKey] = workInProgress;
							nextResource[internalPropsKey] = newProps;
							a: for (ownerDocument = workInProgress.child; null !== ownerDocument;) {
								if (5 === ownerDocument.tag || 6 === ownerDocument.tag) nextResource.appendChild(ownerDocument.stateNode);
								else if (4 !== ownerDocument.tag && 27 !== ownerDocument.tag && null !== ownerDocument.child) {
									ownerDocument.child.return = ownerDocument;
									ownerDocument = ownerDocument.child;
									continue;
								}
								if (ownerDocument === workInProgress) break a;
								for (; null === ownerDocument.sibling;) {
									if (null === ownerDocument.return || ownerDocument.return === workInProgress) break a;
									ownerDocument = ownerDocument.return;
								}
								ownerDocument.sibling.return = ownerDocument.return;
								ownerDocument = ownerDocument.sibling;
							}
							workInProgress.stateNode = nextResource;
							a: switch (setInitialProperties(nextResource, type, newProps), type) {
								case "button":
								case "input":
								case "select":
								case "textarea":
									newProps = !!newProps.autoFocus;
									break a;
								case "img":
									newProps = !0;
									break a;
								default: newProps = !1;
							}
							newProps && markUpdate(workInProgress);
						}
					}
					bubbleProperties(workInProgress);
					workInProgress.subtreeFlags &= -33554433;
					preloadInstanceAndSuspendIfNeeded(workInProgress, workInProgress.type, null === current ? null : current.memoizedProps, workInProgress.pendingProps, renderLanes);
					return null;
				case 6:
					if (current && null != workInProgress.stateNode) current.memoizedProps !== newProps && markUpdate(workInProgress);
					else {
						if ("string" !== typeof newProps && null === workInProgress.stateNode) throw Error(formatProdErrorMessage(166));
						current = rootInstanceStackCursor.current;
						if (popHydrationState(workInProgress)) {
							current = workInProgress.stateNode;
							renderLanes = workInProgress.memoizedProps;
							newProps = null;
							type = hydrationParentFiber;
							if (null !== type) switch (type.tag) {
								case 27:
								case 5: newProps = type.memoizedProps;
							}
							current[internalInstanceKey] = workInProgress;
							current = current.nodeValue === renderLanes || null !== newProps && !0 === newProps.suppressHydrationWarning || checkForUnmatchedText(current.nodeValue, renderLanes) ? !0 : !1;
							current || throwOnHydrationMismatch(workInProgress, !0);
						} else current = getOwnerDocumentFromRootContainer(current).createTextNode(newProps), current[internalInstanceKey] = workInProgress, workInProgress.stateNode = current;
					}
					bubbleProperties(workInProgress);
					return null;
				case 31:
					renderLanes = workInProgress.memoizedState;
					if (null === current || null !== current.memoizedState) {
						newProps = popHydrationState(workInProgress);
						if (null !== renderLanes) {
							if (null === current) {
								if (!newProps) throw Error(formatProdErrorMessage(318));
								current = workInProgress.memoizedState;
								current = null !== current ? current.dehydrated : null;
								if (!current) throw Error(formatProdErrorMessage(557));
								current[internalInstanceKey] = workInProgress;
							} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
							bubbleProperties(workInProgress);
							current = !1;
						} else renderLanes = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = renderLanes), current = !0;
						if (!current) {
							if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
							popSuspenseHandler(workInProgress);
							return null;
						}
						if (0 !== (workInProgress.flags & 128)) throw Error(formatProdErrorMessage(558));
					}
					bubbleProperties(workInProgress);
					return null;
				case 13:
					newProps = workInProgress.memoizedState;
					if (null === current || null !== current.memoizedState && null !== current.memoizedState.dehydrated) {
						type = popHydrationState(workInProgress);
						if (null !== newProps && null !== newProps.dehydrated) {
							if (null === current) {
								if (!type) throw Error(formatProdErrorMessage(318));
								type = workInProgress.memoizedState;
								type = null !== type ? type.dehydrated : null;
								if (!type) throw Error(formatProdErrorMessage(317));
								type[internalInstanceKey] = workInProgress;
							} else resetHydrationState(), 0 === (workInProgress.flags & 128) && (workInProgress.memoizedState = null), workInProgress.flags |= 4;
							bubbleProperties(workInProgress);
							type = !1;
						} else type = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = type), type = !0;
						if (!type) {
							if (workInProgress.flags & 256) return popSuspenseHandler(workInProgress), workInProgress;
							popSuspenseHandler(workInProgress);
							return null;
						}
					}
					popSuspenseHandler(workInProgress);
					if (0 !== (workInProgress.flags & 128)) return workInProgress.lanes = renderLanes, workInProgress;
					renderLanes = null !== newProps;
					current = null !== current && null !== current.memoizedState;
					renderLanes && (newProps = workInProgress.child, type = null, null !== newProps.alternate && null !== newProps.alternate.memoizedState && null !== newProps.alternate.memoizedState.cachePool && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, null !== newProps.memoizedState && null !== newProps.memoizedState.cachePool && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048));
					renderLanes !== current && renderLanes && (workInProgress.child.flags |= 8192);
					scheduleRetryEffect(workInProgress, workInProgress.updateQueue);
					bubbleProperties(workInProgress);
					return null;
				case 4: return popHostContainer(), null === current && listenToAllSupportedEvents(workInProgress.stateNode.containerInfo), workInProgress.flags |= 67108864, bubbleProperties(workInProgress), null;
				case 10: return popProvider(workInProgress.type), bubbleProperties(workInProgress), null;
				case 19:
					popSuspenseListContext(workInProgress);
					newProps = workInProgress.memoizedState;
					if (null === newProps) return bubbleProperties(workInProgress), null;
					type = 0 !== (workInProgress.flags & 128);
					nextResource = newProps.rendering;
					if (null === nextResource) if (type) cutOffTailIfNeeded(newProps, !1);
					else {
						if (0 !== workInProgressRootExitStatus || null !== current && 0 !== (current.flags & 128)) for (current = workInProgress.child; null !== current;) {
							nextResource = findFirstSuspended(current);
							if (null !== nextResource) {
								workInProgress.flags |= 128;
								cutOffTailIfNeeded(newProps, !1);
								current = nextResource.updateQueue;
								workInProgress.updateQueue = current;
								scheduleRetryEffect(workInProgress, current);
								workInProgress.subtreeFlags = 0;
								current = renderLanes;
								for (renderLanes = workInProgress.child; null !== renderLanes;) resetWorkInProgress(renderLanes, current), renderLanes = renderLanes.sibling;
								pushSuspenseListContext(workInProgress, suspenseStackCursor.current & 1 | 2);
								isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
								return workInProgress.child;
							}
							current = current.sibling;
						}
						null !== newProps.tail && now() > workInProgressRootRenderTargetTime && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
					}
					else {
						if (!type) if (current = findFirstSuspended(nextResource), null !== current) {
							if (workInProgress.flags |= 128, type = !0, current = current.updateQueue, workInProgress.updateQueue = current, scheduleRetryEffect(workInProgress, current), cutOffTailIfNeeded(newProps, !0), null === newProps.tail && "collapsed" !== newProps.tailMode && "visible" !== newProps.tailMode && !nextResource.alternate && !isHydrating) return bubbleProperties(workInProgress), null;
						} else 2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && 536870912 !== renderLanes && (workInProgress.flags |= 128, type = !0, cutOffTailIfNeeded(newProps, !1), workInProgress.lanes = 4194304);
						newProps.isBackwards ? (nextResource.sibling = workInProgress.child, workInProgress.child = nextResource) : (current = newProps.last, null !== current ? current.sibling = nextResource : workInProgress.child = nextResource, newProps.last = nextResource);
					}
					if (null !== newProps.tail) {
						current = newProps.tail;
						a: {
							for (renderLanes = current; null !== renderLanes;) {
								if (null !== renderLanes.alternate) {
									renderLanes = !1;
									break a;
								}
								renderLanes = renderLanes.sibling;
							}
							renderLanes = !0;
						}
						newProps.rendering = current;
						newProps.tail = current.sibling;
						newProps.renderingStartTime = now();
						current.sibling = null;
						nextResource = suspenseStackCursor.current;
						nextResource = type ? nextResource & 1 | 2 : nextResource & 1;
						"visible" === newProps.tailMode || "collapsed" === newProps.tailMode || !renderLanes || isHydrating ? pushSuspenseListContext(workInProgress, nextResource) : (renderLanes = nextResource, push(suspenseHandlerStackCursor, workInProgress), push(suspenseStackCursor, renderLanes), null === shellBoundary && (shellBoundary = workInProgress));
						isHydrating && pushTreeFork(workInProgress, newProps.treeForkCount);
						return current;
					}
					bubbleProperties(workInProgress);
					return null;
				case 22:
				case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), newProps = null !== workInProgress.memoizedState, null !== current ? null !== current.memoizedState !== newProps && (workInProgress.flags |= 8192) : newProps && (workInProgress.flags |= 8192), newProps ? 0 !== (renderLanes & 536870912) && 0 === (workInProgress.flags & 128) && (bubbleProperties(workInProgress), workInProgress.subtreeFlags & 6 && (workInProgress.flags |= 8192)) : bubbleProperties(workInProgress), renderLanes = workInProgress.updateQueue, null !== renderLanes && scheduleRetryEffect(workInProgress, renderLanes.retryQueue), renderLanes = null, null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (renderLanes = current.memoizedState.cachePool.pool), newProps = null, null !== workInProgress.memoizedState && null !== workInProgress.memoizedState.cachePool && (newProps = workInProgress.memoizedState.cachePool.pool), newProps !== renderLanes && (workInProgress.flags |= 2048), null !== current && pop(resumedCache), null;
				case 24: return renderLanes = null, null !== current && (renderLanes = current.memoizedState.cache), workInProgress.memoizedState.cache !== renderLanes && (workInProgress.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress), null;
				case 25: return null;
				case 30: return workInProgress.flags |= 33554432, bubbleProperties(workInProgress), null;
			}
			throw Error(formatProdErrorMessage(156, workInProgress.tag));
		}
		function unwindWork(current, workInProgress) {
			popTreeContext(workInProgress);
			switch (workInProgress.tag) {
				case 1: return current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
				case 3: return popProvider(CacheContext), popHostContainer(), current = workInProgress.flags, 0 !== (current & 65536) && 0 === (current & 128) ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
				case 26:
				case 27:
				case 5: return popHostContext(workInProgress), null;
				case 31:
					if (null !== workInProgress.memoizedState) {
						popSuspenseHandler(workInProgress);
						if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
						resetHydrationState();
					}
					current = workInProgress.flags;
					return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
				case 13:
					popSuspenseHandler(workInProgress);
					current = workInProgress.memoizedState;
					if (null !== current && null !== current.dehydrated) {
						if (null === workInProgress.alternate) throw Error(formatProdErrorMessage(340));
						resetHydrationState();
					}
					current = workInProgress.flags;
					return current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
				case 19: return popSuspenseListContext(workInProgress), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, current = workInProgress.memoizedState, null !== current && (current.rendering = null, current.tail = null), workInProgress.flags |= 4, workInProgress) : null;
				case 4: return popHostContainer(), null;
				case 10: return popProvider(workInProgress.type), null;
				case 22:
				case 23: return popSuspenseHandler(workInProgress), popHiddenContext(), null !== current && pop(resumedCache), current = workInProgress.flags, current & 65536 ? (workInProgress.flags = current & -65537 | 128, workInProgress) : null;
				case 24: return popProvider(CacheContext), null;
				case 25: return null;
				default: return null;
			}
		}
		function unwindInterruptedWork(current, interruptedWork) {
			popTreeContext(interruptedWork);
			switch (interruptedWork.tag) {
				case 3:
					popProvider(CacheContext);
					popHostContainer();
					break;
				case 26:
				case 27:
				case 5:
					popHostContext(interruptedWork);
					break;
				case 4:
					popHostContainer();
					break;
				case 31:
					null !== interruptedWork.memoizedState && popSuspenseHandler(interruptedWork);
					break;
				case 13:
					popSuspenseHandler(interruptedWork);
					break;
				case 19:
					popSuspenseListContext(interruptedWork);
					break;
				case 10:
					popProvider(interruptedWork.type);
					break;
				case 22:
				case 23:
					popSuspenseHandler(interruptedWork);
					popHiddenContext();
					null !== current && pop(resumedCache);
					break;
				case 24: popProvider(CacheContext);
			}
		}
		function commitHookEffectListMount(flags, finishedWork) {
			try {
				var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
				if (null !== lastEffect) {
					var firstEffect = lastEffect.next;
					updateQueue = firstEffect;
					do {
						if ((updateQueue.tag & flags) === flags) {
							lastEffect = void 0;
							var create = updateQueue.create, inst = updateQueue.inst;
							lastEffect = create();
							inst.destroy = lastEffect;
						}
						updateQueue = updateQueue.next;
					} while (updateQueue !== firstEffect);
				}
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
		function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
			try {
				var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
				if (null !== lastEffect) {
					var firstEffect = lastEffect.next;
					updateQueue = firstEffect;
					do {
						if ((updateQueue.tag & flags) === flags) {
							var inst = updateQueue.inst, destroy = inst.destroy;
							if (void 0 !== destroy) {
								inst.destroy = void 0;
								lastEffect = finishedWork;
								var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
								try {
									destroy_();
								} catch (error) {
									captureCommitPhaseError(lastEffect, nearestMountedAncestor, error);
								}
							}
						}
						updateQueue = updateQueue.next;
					} while (updateQueue !== firstEffect);
				}
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
		function commitClassCallbacks(finishedWork) {
			var updateQueue = finishedWork.updateQueue;
			if (null !== updateQueue) {
				var instance = finishedWork.stateNode;
				try {
					commitCallbacks(updateQueue, instance);
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
			}
		}
		function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
			instance.props = resolveClassComponentProps(current.type, current.memoizedProps);
			instance.state = current.memoizedState;
			try {
				instance.componentWillUnmount();
			} catch (error) {
				captureCommitPhaseError(current, nearestMountedAncestor, error);
			}
		}
		function safelyAttachRef(current, nearestMountedAncestor) {
			try {
				var ref = current.ref;
				if (null !== ref) {
					switch (current.tag) {
						case 26:
						case 27:
						case 5:
							var instanceToUse = current.stateNode;
							break;
						case 30:
							var instance = current.stateNode, name = getViewTransitionName(current.memoizedProps, instance);
							if (null === instance.ref || instance.ref.name !== name) instance.ref = createViewTransitionInstance(name);
							instanceToUse = instance.ref;
							break;
						case 7:
							if (null === current.stateNode) {
								var fragmentInstance = new FragmentInstance(current);
								traverseVisibleInstancesAndTextInstances(current.child, !1, addFragmentHandleToFiber, fragmentInstance, void 0, void 0);
								current.stateNode = fragmentInstance;
							}
							instanceToUse = current.stateNode;
							break;
						default: instanceToUse = current.stateNode;
					}
					"function" === typeof ref ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
				}
			} catch (error) {
				captureCommitPhaseError(current, nearestMountedAncestor, error);
			}
		}
		function safelyDetachRef(current, nearestMountedAncestor) {
			var ref = current.ref, refCleanup = current.refCleanup;
			if (null !== ref) if ("function" === typeof refCleanup) try {
				refCleanup();
			} catch (error) {
				captureCommitPhaseError(current, nearestMountedAncestor, error);
			} finally {
				current.refCleanup = null, current = current.alternate, null != current && (current.refCleanup = null);
			}
			else if ("function" === typeof ref) try {
				ref(null);
			} catch (error$148) {
				captureCommitPhaseError(current, nearestMountedAncestor, error$148);
			}
			else ref.current = null;
		}
		function commitNewChildToFragmentInstances(fiber, parentFragmentInstances) {
			if ((5 === fiber.tag || 27 === fiber.tag || 6 === fiber.tag) && null === fiber.alternate && null !== parentFragmentInstances) for (var i = 0; i < parentFragmentInstances.length; i++) commitNewChildToFragmentInstance(fiber.stateNode, parentFragmentInstances[i]);
		}
		function commitFragmentInstanceInsertionEffects(fiber) {
			for (var parent = fiber.return; null !== parent;) {
				isFragmentInstanceParent(parent) && commitNewChildToFragmentInstance(fiber.stateNode, parent.stateNode);
				if (isFragmentInstanceHostBoundary(parent)) break;
				parent = parent.return;
			}
		}
		function commitFragmentInstanceDeletionEffects(fiber) {
			for (var parent = fiber.return; null !== parent;) {
				isFragmentInstanceParent(parent) && deleteChildFromFragmentInstance(fiber.stateNode, parent.stateNode);
				if (isFragmentInstanceHostBoundary(parent)) break;
				parent = parent.return;
			}
		}
		function isFragmentInstanceHostBoundary(fiber) {
			return 5 === fiber.tag || 3 === fiber.tag || 27 === fiber.tag;
		}
		function isFragmentInstanceParent(fiber) {
			return fiber && 7 === fiber.tag && null !== fiber.stateNode;
		}
		function commitHostMount(finishedWork) {
			var type = finishedWork.type, props = finishedWork.memoizedProps, instance = finishedWork.stateNode;
			try {
				a: switch (type) {
					case "button":
					case "input":
					case "select":
					case "textarea":
						props.autoFocus && instance.focus();
						break a;
					case "img": props.src ? instance.src = props.src : props.srcSet && (instance.srcset = props.srcSet);
				}
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
		function commitHostUpdate(finishedWork, newProps, oldProps) {
			try {
				var domElement = finishedWork.stateNode;
				updateProperties(domElement, finishedWork.type, oldProps, newProps);
				domElement[internalPropsKey] = newProps;
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
		function isHostParent(fiber) {
			return 5 === fiber.tag || 3 === fiber.tag || 26 === fiber.tag || 27 === fiber.tag && isSingletonScope(fiber.type) || 4 === fiber.tag;
		}
		function getHostSibling(fiber) {
			a: for (;;) {
				for (; null === fiber.sibling;) {
					if (null === fiber.return || isHostParent(fiber.return)) return null;
					fiber = fiber.return;
				}
				fiber.sibling.return = fiber.return;
				for (fiber = fiber.sibling; 5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag;) {
					if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
					if (fiber.flags & 2) continue a;
					if (null === fiber.child || 4 === fiber.tag) continue a;
					else fiber.child.return = fiber, fiber = fiber.child;
				}
				if (!(fiber.flags & 2)) return fiber.stateNode;
			}
		}
		function insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances) {
			var tag = node.tag;
			if (5 === tag || 6 === tag) tag = node.stateNode, before ? (9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent).insertBefore(tag, before) : (before = 9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent, before.appendChild(tag), parent = parent._reactRootContainer, null !== parent && void 0 !== parent || null !== before.onclick || (before.onclick = noop$1)), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
			else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode, before = null)), node = node.child, null !== node)) for (insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances), node = node.sibling;
		}
		function insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances) {
			var tag = node.tag;
			if (5 === tag || 6 === tag) tag = node.stateNode, before ? parent.insertBefore(tag, before) : parent.appendChild(tag), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = !0;
			else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode)), node = node.child, null !== node)) for (insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling; null !== node;) insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances), node = node.sibling;
		}
		function commitHostSingletonAcquisition(finishedWork) {
			var singleton = finishedWork.stateNode, props = finishedWork.memoizedProps;
			try {
				for (var type = finishedWork.type, attributes = singleton.attributes; attributes.length;) singleton.removeAttributeNode(attributes[0]);
				setInitialProperties(singleton, type, props);
				singleton[internalInstanceKey] = finishedWork;
				singleton[internalPropsKey] = props;
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
		var shouldStartViewTransition = !1;
		var appearingViewTransitions = null;
		function trackEnterViewTransitions(placement) {
			if (30 === placement.tag || 0 !== (placement.subtreeFlags & 33554432)) shouldStartViewTransition = !0;
		}
		var viewTransitionCancelableChildren = null;
		function pushViewTransitionCancelableScope() {
			var prevChildren = viewTransitionCancelableChildren;
			viewTransitionCancelableChildren = null;
			return prevChildren;
		}
		var viewTransitionHostInstanceIdx = 0;
		function applyViewTransitionToHostInstances(fiber, name, className, collectMeasurements, stopAtNestedViewTransitions) {
			viewTransitionHostInstanceIdx = 0;
			return applyViewTransitionToHostInstancesRecursive(fiber.child, name, className, collectMeasurements, stopAtNestedViewTransitions);
		}
		function applyViewTransitionToHostInstancesRecursive(child, name, className, collectMeasurements, stopAtNestedViewTransitions) {
			for (var inViewport = !1; null !== child;) {
				if (5 === child.tag) {
					var instance = child.stateNode;
					if (null !== collectMeasurements) {
						var measurement = measureInstance(instance);
						collectMeasurements.push(measurement);
						measurement.view && (inViewport = !0);
					} else inViewport || measureInstance(instance).view && (inViewport = !0);
					shouldStartViewTransition = !0;
					applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? name : name + "_" + viewTransitionHostInstanceIdx, className);
					viewTransitionHostInstanceIdx++;
				} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || applyViewTransitionToHostInstancesRecursive(child.child, name, className, collectMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
				child = child.sibling;
			}
			return inViewport;
		}
		function restoreViewTransitionOnHostInstances(child, stopAtNestedViewTransitions) {
			for (; null !== child;) {
				if (5 === child.tag) restoreViewTransitionName(child.stateNode, child.memoizedProps);
				else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions || restoreViewTransitionOnHostInstances(child.child, stopAtNestedViewTransitions);
				child = child.sibling;
			}
		}
		function commitAppearingPairViewTransitions(placement) {
			if (0 !== (placement.subtreeFlags & 18874368)) for (placement = placement.child; null !== placement;) {
				if (22 !== placement.tag || null === placement.memoizedState) {
					if (commitAppearingPairViewTransitions(placement), 30 === placement.tag && 0 !== (placement.flags & 18874368) && placement.stateNode.paired) {
						var props = placement.memoizedProps;
						if (null == props.name || "auto" === props.name) throw Error(formatProdErrorMessage(544));
						var name = props.name;
						props = getViewTransitionClassName(props.default, props.share);
						"none" !== props && (applyViewTransitionToHostInstances(placement, name, props, null, !1) || restoreViewTransitionOnHostInstances(placement.child, !1));
					}
				}
				placement = placement.sibling;
			}
		}
		function commitEnterViewTransitions(placement, gesture) {
			if (30 === placement.tag) {
				var state = placement.stateNode, props = placement.memoizedProps, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, state.paired ? props.share : props.enter);
				"none" !== className ? applyViewTransitionToHostInstances(placement, name, className, null, !1) ? (commitAppearingPairViewTransitions(placement), state.paired || gesture || scheduleViewTransitionEvent(placement, props.onEnter)) : restoreViewTransitionOnHostInstances(placement.child, !1) : commitAppearingPairViewTransitions(placement);
			} else if (0 !== (placement.subtreeFlags & 33554432)) for (placement = placement.child; null !== placement;) commitEnterViewTransitions(placement, gesture), placement = placement.sibling;
			else commitAppearingPairViewTransitions(placement);
		}
		function commitDeletedPairViewTransitions(deletion) {
			if (null !== appearingViewTransitions && 0 !== appearingViewTransitions.size) {
				var pairs = appearingViewTransitions;
				if (0 !== (deletion.subtreeFlags & 18874368)) for (deletion = deletion.child; null !== deletion;) {
					if (22 !== deletion.tag || null === deletion.memoizedState) {
						if (30 === deletion.tag && 0 !== (deletion.flags & 18874368)) {
							var props = deletion.memoizedProps, name = props.name;
							if (null != name && "auto" !== name) {
								var pair = pairs.get(name);
								if (void 0 !== pair) {
									var className = getViewTransitionClassName(props.default, props.share);
									"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, scheduleViewTransitionEvent(deletion, props.onShare)) : restoreViewTransitionOnHostInstances(deletion.child, !1));
									pairs.delete(name);
									if (0 === pairs.size) break;
								}
							}
						}
						commitDeletedPairViewTransitions(deletion);
					}
					deletion = deletion.sibling;
				}
			}
		}
		function commitExitViewTransitions(deletion) {
			if (30 === deletion.tag) {
				var props = deletion.memoizedProps, name = getViewTransitionName(props, deletion.stateNode), pair = null !== appearingViewTransitions ? appearingViewTransitions.get(name) : void 0, className = getViewTransitionClassName(props.default, void 0 !== pair ? props.share : props.exit);
				"none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, !1) ? void 0 !== pair ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, appearingViewTransitions.delete(name), scheduleViewTransitionEvent(deletion, props.onShare)) : scheduleViewTransitionEvent(deletion, props.onExit) : restoreViewTransitionOnHostInstances(deletion.child, !1));
				null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
			} else if (0 !== (deletion.subtreeFlags & 33554432)) for (deletion = deletion.child; null !== deletion;) commitExitViewTransitions(deletion), deletion = deletion.sibling;
			else null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
		}
		function commitNestedViewTransitions(changedParent) {
			for (changedParent = changedParent.child; null !== changedParent;) {
				if (30 === changedParent.tag) {
					var props = changedParent.memoizedProps, name = getViewTransitionName(props, changedParent.stateNode);
					props = getViewTransitionClassName(props.default, props.update);
					changedParent.flags &= -5;
					"none" !== props && applyViewTransitionToHostInstances(changedParent, name, props, changedParent.memoizedState = [], !1);
				} else 0 !== (changedParent.subtreeFlags & 33554432) && commitNestedViewTransitions(changedParent);
				changedParent = changedParent.sibling;
			}
		}
		function restorePairedViewTransitions(parent) {
			if (0 !== (parent.subtreeFlags & 18874368)) for (parent = parent.child; null !== parent;) {
				if (22 !== parent.tag || null === parent.memoizedState) {
					if (30 === parent.tag && 0 !== (parent.flags & 18874368)) {
						var instance = parent.stateNode;
						null !== instance.paired && (instance.paired = null, restoreViewTransitionOnHostInstances(parent.child, !1));
					}
					restorePairedViewTransitions(parent);
				}
				parent = parent.sibling;
			}
		}
		function restoreEnterOrExitViewTransitions(fiber) {
			if (30 === fiber.tag) fiber.stateNode.paired = null, restoreViewTransitionOnHostInstances(fiber.child, !1), restorePairedViewTransitions(fiber);
			else if (0 !== (fiber.subtreeFlags & 33554432)) for (fiber = fiber.child; null !== fiber;) restoreEnterOrExitViewTransitions(fiber), fiber = fiber.sibling;
			else restorePairedViewTransitions(fiber);
		}
		function restoreNestedViewTransitions(changedParent) {
			for (changedParent = changedParent.child; null !== changedParent;) 30 === changedParent.tag ? restoreViewTransitionOnHostInstances(changedParent.child, !1) : 0 !== (changedParent.subtreeFlags & 33554432) && restoreNestedViewTransitions(changedParent), changedParent = changedParent.sibling;
		}
		function measureViewTransitionHostInstancesRecursive(parentViewTransition, child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) {
			for (var inViewport = !1; null !== child;) {
				if (5 === child.tag) {
					var instance = child.stateNode;
					if (null !== previousMeasurements && viewTransitionHostInstanceIdx < previousMeasurements.length) {
						var previousMeasurement = previousMeasurements[viewTransitionHostInstanceIdx], nextMeasurement = measureInstance(instance);
						if (previousMeasurement.view || nextMeasurement.view) inViewport = !0;
						var JSCompiler_temp;
						if (JSCompiler_temp = 0 === (parentViewTransition.flags & 4)) if (nextMeasurement.clip) JSCompiler_temp = !0;
						else {
							JSCompiler_temp = previousMeasurement.rect;
							var newRect = nextMeasurement.rect;
							JSCompiler_temp = JSCompiler_temp.y !== newRect.y || JSCompiler_temp.x !== newRect.x || JSCompiler_temp.height !== newRect.height || JSCompiler_temp.width !== newRect.width;
						}
						JSCompiler_temp && (parentViewTransition.flags |= 4);
						nextMeasurement.abs ? nextMeasurement = !previousMeasurement.abs : (previousMeasurement = previousMeasurement.rect, nextMeasurement = nextMeasurement.rect, nextMeasurement = previousMeasurement.height !== nextMeasurement.height || previousMeasurement.width !== nextMeasurement.width);
						nextMeasurement && (parentViewTransition.flags |= 32);
					} else parentViewTransition.flags |= 32;
					0 !== (parentViewTransition.flags & 4) && applyViewTransitionName(instance, 0 === viewTransitionHostInstanceIdx ? newName : newName + "_" + viewTransitionHostInstanceIdx, className);
					inViewport && 0 !== (parentViewTransition.flags & 4) || (null === viewTransitionCancelableChildren && (viewTransitionCancelableChildren = []), viewTransitionCancelableChildren.push(instance, 0 === viewTransitionHostInstanceIdx ? oldName : oldName + "_" + viewTransitionHostInstanceIdx, child.memoizedProps));
					viewTransitionHostInstanceIdx++;
				} else if (22 !== child.tag || null === child.memoizedState) 30 === child.tag && stopAtNestedViewTransitions ? parentViewTransition.flags |= child.flags & 32 : measureViewTransitionHostInstancesRecursive(parentViewTransition, child.child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) && (inViewport = !0);
				child = child.sibling;
			}
			return inViewport;
		}
		function measureNestedViewTransitions(changedParent, gesture) {
			for (changedParent = changedParent.child; null !== changedParent;) {
				if (30 === changedParent.tag) {
					var props = changedParent.memoizedProps, state = changedParent.stateNode, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, props.update);
					if (gesture) {
						state = state.clones;
						var previousMeasurements = null === state ? null : state.map(measureClonedInstance);
					} else previousMeasurements = changedParent.memoizedState, changedParent.memoizedState = null;
					state = changedParent;
					var child = changedParent.child;
					viewTransitionHostInstanceIdx = 0;
					name = measureViewTransitionHostInstancesRecursive(state, child, name, name, className, previousMeasurements, !1);
					0 !== (changedParent.flags & 4) && name && (gesture || scheduleViewTransitionEvent(changedParent, props.onUpdate));
				} else 0 !== (changedParent.subtreeFlags & 33554432) && measureNestedViewTransitions(changedParent, gesture);
				changedParent = changedParent.sibling;
			}
		}
		var offscreenSubtreeIsHidden = !1;
		var offscreenSubtreeWasHidden = !1;
		var offscreenDirectParentIsHidden = !1;
		var needsFormReset = !1;
		var PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set;
		var nextEffect = null;
		var viewTransitionContextChanged = !1;
		var inUpdateViewTransition = !1;
		var rootViewTransitionAffected = !1;
		var rootViewTransitionNameCanceled = !1;
		function commitBeforeMutationEffects(root, firstChild, committedLanes) {
			root = root.containerInfo;
			eventsEnabled = _enabled;
			root = getActiveElementDeep(root);
			if (hasSelectionCapabilities(root)) {
				if ("selectionStart" in root) var JSCompiler_temp = {
					start: root.selectionStart,
					end: root.selectionEnd
				};
				else a: {
					JSCompiler_temp = (JSCompiler_temp = root.ownerDocument) && JSCompiler_temp.defaultView || window;
					var selection = JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
					if (selection && 0 !== selection.rangeCount) {
						JSCompiler_temp = selection.anchorNode;
						var anchorOffset = selection.anchorOffset, focusNode = selection.focusNode;
						selection = selection.focusOffset;
						try {
							JSCompiler_temp.nodeType, focusNode.nodeType;
						} catch (e$21) {
							JSCompiler_temp = null;
							break a;
						}
						var length = 0, start = -1, end = -1, indexWithinAnchor = 0, indexWithinFocus = 0, node = root, parentNode = null;
						b: for (;;) {
							for (var next;;) {
								node !== JSCompiler_temp || 0 !== anchorOffset && 3 !== node.nodeType || (start = length + anchorOffset);
								node !== focusNode || 0 !== selection && 3 !== node.nodeType || (end = length + selection);
								3 === node.nodeType && (length += node.nodeValue.length);
								if (null === (next = node.firstChild)) break;
								parentNode = node;
								node = next;
							}
							for (;;) {
								if (node === root) break b;
								parentNode === JSCompiler_temp && ++indexWithinAnchor === anchorOffset && (start = length);
								parentNode === focusNode && ++indexWithinFocus === selection && (end = length);
								if (null !== (next = node.nextSibling)) break;
								node = parentNode;
								parentNode = node.parentNode;
							}
							node = next;
						}
						JSCompiler_temp = -1 === start || -1 === end ? null : {
							start,
							end
						};
					} else JSCompiler_temp = null;
				}
				JSCompiler_temp = JSCompiler_temp || {
					start: 0,
					end: 0
				};
			} else JSCompiler_temp = null;
			selectionInformation = {
				focusedElem: root,
				selectionRange: JSCompiler_temp
			};
			_enabled = !1;
			committedLanes = (committedLanes & 335544064) === committedLanes;
			nextEffect = firstChild;
			for (firstChild = committedLanes ? 9270 : 1024; null !== nextEffect;) {
				root = nextEffect;
				if (committedLanes && (JSCompiler_temp = root.deletions, null !== JSCompiler_temp)) for (anchorOffset = 0; anchorOffset < JSCompiler_temp.length; anchorOffset++) committedLanes && commitExitViewTransitions(JSCompiler_temp[anchorOffset]);
				if (null === root.alternate && 0 !== (root.flags & 2)) committedLanes && trackEnterViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes);
				else {
					if (22 === root.tag) {
						if (JSCompiler_temp = root.alternate, null !== root.memoizedState) {
							null !== JSCompiler_temp && null === JSCompiler_temp.memoizedState && committedLanes && commitExitViewTransitions(JSCompiler_temp);
							commitBeforeMutationEffects_complete(committedLanes);
							continue;
						} else if (null !== JSCompiler_temp && null !== JSCompiler_temp.memoizedState) {
							committedLanes && trackEnterViewTransitions(root);
							commitBeforeMutationEffects_complete(committedLanes);
							continue;
						}
					}
					JSCompiler_temp = root.child;
					0 !== (root.subtreeFlags & firstChild) && null !== JSCompiler_temp ? (JSCompiler_temp.return = root, nextEffect = JSCompiler_temp) : (committedLanes && commitNestedViewTransitions(root), commitBeforeMutationEffects_complete(committedLanes));
				}
			}
			appearingViewTransitions = null;
		}
		function commitBeforeMutationEffects_complete(isViewTransitionEligible$jscomp$0) {
			for (; null !== nextEffect;) {
				var fiber = nextEffect, isViewTransitionEligible = isViewTransitionEligible$jscomp$0, current = fiber.alternate, flags = fiber.flags;
				switch (fiber.tag) {
					case 0:
					case 11:
					case 15: break;
					case 1:
						if (0 !== (flags & 1024) && null !== current) {
							isViewTransitionEligible = void 0;
							flags = current.memoizedProps;
							current = current.memoizedState;
							var instance = fiber.stateNode;
							try {
								var resolvedPrevProps = resolveClassComponentProps(fiber.type, flags);
								isViewTransitionEligible = instance.getSnapshotBeforeUpdate(resolvedPrevProps, current);
								instance.__reactInternalSnapshotBeforeUpdate = isViewTransitionEligible;
							} catch (error) {
								captureCommitPhaseError(fiber, fiber.return, error);
							}
						}
						break;
					case 3:
						if (0 !== (flags & 1024)) {
							if (current = fiber.stateNode.containerInfo, isViewTransitionEligible = current.nodeType, 9 === isViewTransitionEligible) clearContainerSparingly(current);
							else if (1 === isViewTransitionEligible) switch (current.nodeName) {
								case "HEAD":
								case "HTML":
								case "BODY":
									clearContainerSparingly(current);
									break;
								default: current.textContent = "";
							}
						}
						break;
					case 5:
					case 26:
					case 27:
					case 6:
					case 4:
					case 17: break;
					case 30:
						isViewTransitionEligible && null !== current && (isViewTransitionEligible = getViewTransitionName(current.memoizedProps, current.stateNode), flags = fiber.memoizedProps, flags = getViewTransitionClassName(flags.default, flags.update), "none" !== flags && applyViewTransitionToHostInstances(current, isViewTransitionEligible, flags, current.memoizedState = [], !0));
						break;
					default: if (0 !== (flags & 1024)) throw Error(formatProdErrorMessage(163));
				}
				current = fiber.sibling;
				if (null !== current) {
					current.return = fiber.return;
					nextEffect = current;
					break;
				}
				nextEffect = fiber.return;
			}
		}
		function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
			var flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					flags & 4 && commitHookEffectListMount(5, finishedWork);
					break;
				case 1:
					recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					if (flags & 4) if (finishedRoot = finishedWork.stateNode, null === current) try {
						finishedRoot.componentDidMount();
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
					else {
						var prevProps = resolveClassComponentProps(finishedWork.type, current.memoizedProps);
						current = current.memoizedState;
						try {
							finishedRoot.componentDidUpdate(prevProps, current, finishedRoot.__reactInternalSnapshotBeforeUpdate);
						} catch (error$146) {
							captureCommitPhaseError(finishedWork, finishedWork.return, error$146);
						}
					}
					flags & 64 && commitClassCallbacks(finishedWork);
					flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 3:
					recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					if (flags & 64 && (finishedRoot = finishedWork.updateQueue, null !== finishedRoot)) {
						current = null;
						if (null !== finishedWork.child) switch (finishedWork.child.tag) {
							case 27:
							case 5:
								current = finishedWork.child.stateNode;
								break;
							case 1: current = finishedWork.child.stateNode;
						}
						try {
							commitCallbacks(finishedRoot, current);
						} catch (error) {
							captureCommitPhaseError(finishedWork, finishedWork.return, error);
						}
					}
					break;
				case 27: null === current && flags & 4 && commitHostSingletonAcquisition(finishedWork);
				case 26:
				case 5:
					recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					null === current && flags & 4 && commitHostMount(finishedWork);
					flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 12:
					recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					break;
				case 31:
					recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
					break;
				case 13:
					recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
					flags & 64 && (finishedRoot = finishedWork.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot && (finishedWork = retryDehydratedSuspenseBoundary.bind(null, finishedWork), registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
					break;
				case 22:
					flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
					if (!flags) {
						var newOffscreenSubtreeWasHidden = null !== current && null !== current.memoizedState || offscreenSubtreeWasHidden;
						current = offscreenSubtreeIsHidden;
						prevProps = offscreenSubtreeWasHidden;
						offscreenSubtreeIsHidden = flags;
						(offscreenSubtreeWasHidden = newOffscreenSubtreeWasHidden) && !prevProps ? (flags = 2, 0 !== (finishedWork.subtreeFlags & 8772) && (flags |= 1), recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, flags)) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
						offscreenSubtreeIsHidden = current;
						offscreenSubtreeWasHidden = prevProps;
					}
					break;
				case 30:
					recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
					flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
					break;
				case 7: flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
				default: recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
			}
		}
		function hideOrUnhideAllChildren(parentFiber, isHidden) {
			for (parentFiber = parentFiber.child; null !== parentFiber;) hideOrUnhideAllChildrenOnFiber(parentFiber, isHidden), parentFiber = parentFiber.sibling;
		}
		function hideOrUnhideAllChildrenOnFiber(fiber, isHidden) {
			switch (fiber.tag) {
				case 5:
				case 26:
					try {
						var instance = fiber.stateNode;
						if (isHidden) {
							var style = instance.style;
							"function" === typeof style.setProperty ? style.setProperty("display", "none", "important") : style.display = "none";
						} else {
							var instance$jscomp$0 = fiber.stateNode, styleProp = fiber.memoizedProps.style, display = void 0 !== styleProp && null !== styleProp && styleProp.hasOwnProperty("display") ? styleProp.display : null;
							instance$jscomp$0.style.display = null == display || "boolean" === typeof display ? "" : ("" + display).trim();
						}
					} catch (error) {
						captureCommitPhaseError(fiber, fiber.return, error);
					}
					hideOrUnhideNearestPortals(fiber, isHidden);
					break;
				case 6:
					try {
						fiber.stateNode.nodeValue = isHidden ? "" : fiber.memoizedProps, viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(fiber, fiber.return, error);
					}
					break;
				case 18:
					try {
						var instance$jscomp$1 = fiber.stateNode;
						isHidden ? hideOrUnhideDehydratedBoundary(instance$jscomp$1, !0) : hideOrUnhideDehydratedBoundary(fiber.stateNode, !1);
					} catch (error) {
						captureCommitPhaseError(fiber, fiber.return, error);
					}
					break;
				case 22:
				case 23:
					null === fiber.memoizedState && hideOrUnhideAllChildren(fiber, isHidden);
					break;
				default: hideOrUnhideAllChildren(fiber, isHidden);
			}
		}
		function hideOrUnhideNearestPortals(parentFiber, isHidden$jscomp$0) {
			if (parentFiber.subtreeFlags & 67108864) for (parentFiber = parentFiber.child; null !== parentFiber;) {
				a: {
					var fiber = parentFiber, isHidden = isHidden$jscomp$0;
					switch (fiber.tag) {
						case 4:
							hideOrUnhideAllChildrenOnFiber(fiber, isHidden);
							break a;
						case 22:
							null === fiber.memoizedState && hideOrUnhideNearestPortals(fiber, isHidden);
							break a;
						default: hideOrUnhideNearestPortals(fiber, isHidden);
					}
				}
				parentFiber = parentFiber.sibling;
			}
		}
		function detachFiberAfterEffects(fiber) {
			var alternate = fiber.alternate;
			null !== alternate && (fiber.alternate = null, detachFiberAfterEffects(alternate));
			fiber.child = null;
			fiber.deletions = null;
			fiber.sibling = null;
			5 === fiber.tag && (alternate = fiber.stateNode, null !== alternate && detachDeletedInstance(alternate));
			fiber.stateNode = null;
			fiber.return = null;
			fiber.dependencies = null;
			fiber.memoizedProps = null;
			fiber.memoizedState = null;
			fiber.pendingProps = null;
			fiber.stateNode = null;
			fiber.updateQueue = null;
		}
		var hostParent = null;
		var hostParentIsContainer = !1;
		function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
			for (parent = parent.child; null !== parent;) commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
		}
		function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
			if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount) try {
				injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
			} catch (err) {}
			switch (deletedFiber.tag) {
				case 26:
					offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
					recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
					deletedFiber.memoizedState ? deletedFiber.memoizedState.count-- : deletedFiber.stateNode && !offscreenSubtreeWasHidden && (deletedFiber = deletedFiber.stateNode, deletedFiber.parentNode.removeChild(deletedFiber));
					break;
				case 27:
					offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
					commitFragmentInstanceDeletionEffects(deletedFiber);
					var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
					isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = !1);
					recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
					releaseSingletonInstance(deletedFiber.stateNode, deletedFiber.type, deletedFiber.memoizedProps);
					hostParent = prevHostParent;
					hostParentIsContainer = prevHostParentIsContainer;
					break;
				case 5: offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), commitFragmentInstanceDeletionEffects(deletedFiber);
				case 6:
					6 === deletedFiber.tag && commitFragmentInstanceDeletionEffects(deletedFiber);
					prevHostParent = hostParent;
					prevHostParentIsContainer = hostParentIsContainer;
					hostParent = null;
					recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
					hostParent = prevHostParent;
					hostParentIsContainer = prevHostParentIsContainer;
					if (null !== hostParent) if (hostParentIsContainer) try {
						(9 === hostParent.nodeType ? hostParent.body : "HTML" === hostParent.nodeName ? hostParent.ownerDocument.body : hostParent).removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
					}
					else try {
						hostParent.removeChild(deletedFiber.stateNode), viewTransitionMutationContext = !0;
					} catch (error) {
						captureCommitPhaseError(deletedFiber, nearestMountedAncestor, error);
					}
					break;
				case 18:
					null !== hostParent && (hostParentIsContainer ? (finishedRoot = hostParent, clearHydrationBoundary(9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, deletedFiber.stateNode), retryIfBlockedOn(finishedRoot)) : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
					break;
				case 4:
					prevHostParent = hostParent;
					prevHostParentIsContainer = hostParentIsContainer;
					hostParent = deletedFiber.stateNode.containerInfo;
					hostParentIsContainer = !0;
					recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
					hostParent = prevHostParent;
					hostParentIsContainer = prevHostParentIsContainer;
					break;
				case 0:
				case 11:
				case 14:
				case 15:
					commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
					offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
					recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
					break;
				case 1:
					offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, "function" === typeof prevHostParent.componentWillUnmount && safelyCallComponentWillUnmount(deletedFiber, nearestMountedAncestor, prevHostParent));
					recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
					break;
				case 21:
					recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
					break;
				case 22:
					offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || null !== deletedFiber.memoizedState;
					recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
					offscreenSubtreeWasHidden = prevHostParent;
					break;
				case 30:
					safelyDetachRef(deletedFiber, nearestMountedAncestor);
					recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
					break;
				case 7:
					offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
					recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
					break;
				default: recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, deletedFiber);
			}
		}
		function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
			if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot))) {
				finishedRoot = finishedRoot.dehydrated;
				try {
					retryIfBlockedOn(finishedRoot);
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
			}
		}
		function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
			if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot)))) try {
				retryIfBlockedOn(finishedRoot);
			} catch (error) {
				captureCommitPhaseError(finishedWork, finishedWork.return, error);
			}
		}
		function getRetryCache(finishedWork) {
			switch (finishedWork.tag) {
				case 31:
				case 13:
				case 19:
					var retryCache = finishedWork.stateNode;
					null === retryCache && (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
					return retryCache;
				case 22: return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, null === retryCache && (retryCache = finishedWork._retryCache = new PossiblyWeakSet()), retryCache;
				default: throw Error(formatProdErrorMessage(435, finishedWork.tag));
			}
		}
		function attachSuspenseRetryListeners(finishedWork, wakeables) {
			var retryCache = getRetryCache(finishedWork);
			wakeables.forEach(function(wakeable) {
				if (!retryCache.has(wakeable)) {
					retryCache.add(wakeable);
					var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
					wakeable.then(retry, retry);
				}
			});
		}
		function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber, lanes) {
			var deletions = parentFiber.deletions;
			if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
				var childToDelete = deletions[i], root = root$jscomp$0, returnFiber = parentFiber, parent = returnFiber;
				a: for (; null !== parent;) {
					switch (parent.tag) {
						case 27:
							if (isSingletonScope(parent.type)) {
								hostParent = parent.stateNode;
								hostParentIsContainer = !1;
								break a;
							}
							break;
						case 5:
							hostParent = parent.stateNode;
							hostParentIsContainer = !1;
							break a;
						case 3:
						case 4:
							hostParent = parent.stateNode.containerInfo;
							hostParentIsContainer = !0;
							break a;
					}
					parent = parent.return;
				}
				if (null === hostParent) throw Error(formatProdErrorMessage(160));
				commitDeletionEffectsOnFiber(root, returnFiber, childToDelete);
				hostParent = null;
				hostParentIsContainer = !1;
				root = childToDelete.alternate;
				null !== root && (root.return = null);
				childToDelete.return = null;
			}
			if (parentFiber.subtreeFlags & 13886) for (parentFiber = parentFiber.child; null !== parentFiber;) commitMutationEffectsOnFiber(parentFiber, root$jscomp$0, lanes), parentFiber = parentFiber.sibling;
		}
		var currentHoistableRoot = null;
		function commitMutationEffectsOnFiber(finishedWork, root, lanes) {
			var current = finishedWork.alternate, flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					if (flags & 4 && (current = finishedWork.updateQueue, current = null !== current ? current.events : null, null !== current)) for (var ii = 0; ii < current.length; ii++) {
						var _eventPayloads$ii2 = current[ii];
						_eventPayloads$ii2.ref.impl = _eventPayloads$ii2.nextImpl;
					}
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					commitReconciliationEffects(finishedWork);
					flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
					break;
				case 1:
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					commitReconciliationEffects(finishedWork);
					flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
					flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, null !== finishedWork && (root = finishedWork.callbacks, null !== root && (lanes = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = null === lanes ? root : lanes.concat(root))));
					break;
				case 26:
					ii = currentHoistableRoot;
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					commitReconciliationEffects(finishedWork);
					flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
					if (flags & 4) if (flags = null !== current ? current.memoizedState : null, lanes = finishedWork.memoizedState, null === current) if (null === lanes) if (null === finishedWork.stateNode) if (offscreenSubtreeIsHidden) finishedWork.stateNode = createHoistableInstance(finishedWork.type, finishedWork.memoizedProps, root.containerInfo, finishedWork);
					else {
						a: {
							root = finishedWork.type;
							lanes = finishedWork.memoizedProps;
							flags = ii.ownerDocument || ii;
							b: switch (root) {
								case "title":
									current = flags.getElementsByTagName("title")[0];
									if (!current || current[internalHoistableMarker] || current[internalInstanceKey] || "http://www.w3.org/2000/svg" === current.namespaceURI || current.hasAttribute("itemprop")) current = flags.createElement(root), flags.head.insertBefore(current, flags.querySelector("head > title"));
									setInitialProperties(current, root, lanes);
									current[internalInstanceKey] = finishedWork;
									markNodeAsHoistable(current);
									root = current;
									break a;
								case "link":
									if (ii = getHydratableHoistableCache("link", "href", flags).get(root + (lanes.href || ""))) {
										for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("href") === (null == lanes.href || "" === lanes.href ? null : lanes.href) && current.getAttribute("rel") === (null == lanes.rel ? null : lanes.rel) && current.getAttribute("title") === (null == lanes.title ? null : lanes.title) && current.getAttribute("crossorigin") === (null == lanes.crossOrigin ? null : lanes.crossOrigin)) {
											ii.splice(_eventPayloads$ii2, 1);
											break b;
										}
									}
									current = flags.createElement(root);
									setInitialProperties(current, root, lanes);
									flags.head.appendChild(current);
									break;
								case "meta":
									if (ii = getHydratableHoistableCache("meta", "content", flags).get(root + (lanes.content || ""))) {
										for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++) if (current = ii[_eventPayloads$ii2], current.getAttribute("content") === (null == lanes.content ? null : "" + lanes.content) && current.getAttribute("name") === (null == lanes.name ? null : lanes.name) && current.getAttribute("property") === (null == lanes.property ? null : lanes.property) && current.getAttribute("http-equiv") === (null == lanes.httpEquiv ? null : lanes.httpEquiv) && current.getAttribute("charset") === (null == lanes.charSet ? null : lanes.charSet)) {
											ii.splice(_eventPayloads$ii2, 1);
											break b;
										}
									}
									current = flags.createElement(root);
									setInitialProperties(current, root, lanes);
									flags.head.appendChild(current);
									break;
								default: throw Error(formatProdErrorMessage(468, root));
							}
							current[internalInstanceKey] = finishedWork;
							markNodeAsHoistable(current);
							root = current;
						}
						finishedWork.stateNode = root;
					}
					else offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode);
					else finishedWork.stateNode = acquireResource(ii, lanes, finishedWork.memoizedProps);
					else flags !== lanes ? (null === flags ? (root = current.stateNode, null === root || offscreenSubtreeWasHidden || root.parentNode.removeChild(root)) : flags.count--, null === lanes ? offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode) : acquireResource(ii, lanes, finishedWork.memoizedProps)) : null === lanes && null !== finishedWork.stateNode && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
					break;
				case 27:
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					commitReconciliationEffects(finishedWork);
					flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
					null !== current && flags & 4 && commitHostUpdate(finishedWork, finishedWork.memoizedProps, current.memoizedProps);
					break;
				case 5:
					ii = offscreenDirectParentIsHidden;
					offscreenDirectParentIsHidden = !1;
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					offscreenDirectParentIsHidden = ii;
					commitReconciliationEffects(finishedWork);
					flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
					if (finishedWork.flags & 32) {
						root = finishedWork.stateNode;
						try {
							setTextContent(root, ""), viewTransitionMutationContext = !0;
						} catch (error) {
							captureCommitPhaseError(finishedWork, finishedWork.return, error);
						}
					}
					flags & 4 && null != finishedWork.stateNode && (root = finishedWork.memoizedProps, commitHostUpdate(finishedWork, root, null !== current ? current.memoizedProps : root));
					flags & 1024 && (needsFormReset = !0);
					break;
				case 6:
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					commitReconciliationEffects(finishedWork);
					if (flags & 4) {
						if (null === finishedWork.stateNode) throw Error(formatProdErrorMessage(162));
						root = finishedWork.memoizedProps;
						lanes = finishedWork.stateNode;
						try {
							lanes.nodeValue = root, viewTransitionMutationContext = !0;
						} catch (error) {
							captureCommitPhaseError(finishedWork, finishedWork.return, error);
						}
					}
					break;
				case 3:
					viewTransitionMutationContext = !1;
					tagCaches = null;
					ii = currentHoistableRoot;
					currentHoistableRoot = getHoistableRoot(root.containerInfo);
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					currentHoistableRoot = ii;
					commitReconciliationEffects(finishedWork);
					if (flags & 4 && null !== current && current.memoizedState.isDehydrated) try {
						retryIfBlockedOn(root.containerInfo);
					} catch (error) {
						captureCommitPhaseError(finishedWork, finishedWork.return, error);
					}
					needsFormReset && (needsFormReset = !1, recursivelyResetForms(finishedWork));
					viewTransitionMutationContext = !1;
					break;
				case 4:
					flags = offscreenDirectParentIsHidden;
					offscreenDirectParentIsHidden = offscreenSubtreeIsHidden;
					current = pushMutationContext();
					ii = currentHoistableRoot;
					currentHoistableRoot = getHoistableRoot(finishedWork.stateNode.containerInfo);
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					commitReconciliationEffects(finishedWork);
					currentHoistableRoot = ii;
					viewTransitionMutationContext && inUpdateViewTransition && (rootViewTransitionAffected = !0);
					viewTransitionMutationContext = current;
					offscreenDirectParentIsHidden = flags;
					break;
				case 12:
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					commitReconciliationEffects(finishedWork);
					break;
				case 31:
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					commitReconciliationEffects(finishedWork);
					flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
					break;
				case 13:
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					commitReconciliationEffects(finishedWork);
					finishedWork.child.flags & 8192 && null !== finishedWork.memoizedState !== (null !== current && null !== current.memoizedState) && (globalMostRecentFallbackTime = now());
					flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
					break;
				case 22:
					ii = null !== finishedWork.memoizedState;
					_eventPayloads$ii2 = null !== current && null !== current.memoizedState;
					var prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden, prevOffscreenDirectParentIsHidden$166 = offscreenDirectParentIsHidden;
					offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || ii;
					offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166 || ii;
					offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || _eventPayloads$ii2;
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
					offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166;
					offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
					commitReconciliationEffects(finishedWork);
					flags & 8192 && (root = finishedWork.stateNode, root._visibility = ii ? root._visibility & -2 : root._visibility | 1, !ii || null === current || _eventPayloads$ii2 || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || (root = _eventPayloads$ii2 || offscreenSubtreeWasHidden, lanes = offscreenSubtreeIsHidden, current = offscreenSubtreeWasHidden, offscreenSubtreeIsHidden = ii || offscreenSubtreeIsHidden, offscreenSubtreeWasHidden = root, recursivelyTraverseDisappearLayoutEffects(finishedWork, 2), offscreenSubtreeIsHidden = lanes, offscreenSubtreeWasHidden = current), !ii && offscreenDirectParentIsHidden || hideOrUnhideAllChildren(finishedWork, ii));
					flags & 4 && (root = finishedWork.updateQueue, null !== root && (lanes = root.retryQueue, null !== lanes && (root.retryQueue = null, attachSuspenseRetryListeners(finishedWork, lanes))));
					break;
				case 19:
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					commitReconciliationEffects(finishedWork);
					flags & 4 && (root = finishedWork.updateQueue, null !== root && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root)));
					break;
				case 30:
					flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
					flags = pushMutationContext();
					ii = inUpdateViewTransition;
					_eventPayloads$ii2 = (lanes & 335544064) === lanes;
					prevOffscreenSubtreeIsHidden = finishedWork.memoizedProps;
					inUpdateViewTransition = _eventPayloads$ii2 && "none" !== getViewTransitionClassName(prevOffscreenSubtreeIsHidden.default, prevOffscreenSubtreeIsHidden.update);
					recursivelyTraverseMutationEffects(root, finishedWork, lanes);
					commitReconciliationEffects(finishedWork);
					_eventPayloads$ii2 && null !== current && viewTransitionMutationContext && (finishedWork.flags |= 4);
					inUpdateViewTransition = ii;
					viewTransitionMutationContext = flags;
					break;
				case 21: break;
				case 7: flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return)), current && null !== current.stateNode && (current.stateNode._fragmentFiber = finishedWork);
				default: recursivelyTraverseMutationEffects(root, finishedWork, lanes), commitReconciliationEffects(finishedWork);
			}
		}
		function commitReconciliationEffects(finishedWork) {
			var flags = finishedWork.flags;
			if (flags & 2) {
				try {
					for (var hostParentFiber, parentFiber = finishedWork.return; null !== parentFiber;) {
						if (isHostParent(parentFiber)) {
							hostParentFiber = parentFiber;
							break;
						}
						parentFiber = parentFiber.return;
					}
					parentFiber = null;
					for (var parent = finishedWork.return; null !== parent;) {
						if (isFragmentInstanceParent(parent)) {
							var fragmentInstance = parent.stateNode;
							null === parentFiber ? parentFiber = [fragmentInstance] : parentFiber.push(fragmentInstance);
						}
						if (isFragmentInstanceHostBoundary(parent)) break;
						parent = parent.return;
					}
					var JSCompiler_inline_result = parentFiber;
					if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
					switch (hostParentFiber.tag) {
						case 27:
							var parent$jscomp$0 = hostParentFiber.stateNode;
							insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$jscomp$0, JSCompiler_inline_result);
							break;
						case 5:
							var parent$149 = hostParentFiber.stateNode;
							hostParentFiber.flags & 32 && (setTextContent(parent$149, ""), hostParentFiber.flags &= -33);
							insertOrAppendPlacementNode(finishedWork, getHostSibling(finishedWork), parent$149, JSCompiler_inline_result);
							break;
						case 3:
						case 4:
							var parent$151 = hostParentFiber.stateNode.containerInfo;
							insertOrAppendPlacementNodeIntoContainer(finishedWork, getHostSibling(finishedWork), parent$151, JSCompiler_inline_result);
							break;
						default: throw Error(formatProdErrorMessage(161));
					}
				} catch (error) {
					captureCommitPhaseError(finishedWork, finishedWork.return, error);
				}
				finishedWork.flags &= -3;
			}
			flags & 4096 && (finishedWork.flags &= -4097);
		}
		function recursivelyResetForms(parentFiber) {
			if (parentFiber.subtreeFlags & 1024) for (parentFiber = parentFiber.child; null !== parentFiber;) {
				var fiber = parentFiber;
				recursivelyResetForms(fiber);
				5 === fiber.tag && fiber.flags & 1024 && (fiber = fiber.stateNode, _enabled = !0, fiber.reset(), _enabled = !1);
				parentFiber = parentFiber.sibling;
			}
		}
		function recursivelyTraverseAfterMutationEffects(root, parentFiber) {
			if (parentFiber.subtreeFlags & 9270) for (parentFiber = parentFiber.child; null !== parentFiber;) commitAfterMutationEffectsOnFiber(parentFiber, root), parentFiber = parentFiber.sibling;
			else measureNestedViewTransitions(parentFiber, !1);
		}
		function commitAfterMutationEffectsOnFiber(finishedWork, root) {
			var current = finishedWork.alternate;
			if (null === current) commitEnterViewTransitions(finishedWork, !1);
			else switch (finishedWork.tag) {
				case 3:
					rootViewTransitionNameCanceled = viewTransitionContextChanged = !1;
					pushViewTransitionCancelableScope();
					recursivelyTraverseAfterMutationEffects(root, finishedWork);
					if (!viewTransitionContextChanged && !rootViewTransitionAffected) {
						finishedWork = viewTransitionCancelableChildren;
						if (null !== finishedWork) for (var i = 0; i < finishedWork.length; i += 3) {
							current = finishedWork[i];
							var oldName = finishedWork[i + 1];
							restoreViewTransitionName(current, finishedWork[i + 2]);
							current = current.ownerDocument.documentElement;
							null !== current && current.animate({
								opacity: [0, 0],
								pointerEvents: ["none", "none"]
							}, {
								duration: 0,
								fill: "forwards",
								pseudoElement: "::view-transition-group(" + oldName + ")"
							});
						}
						finishedWork = root.containerInfo;
						finishedWork = 9 === finishedWork.nodeType ? finishedWork.documentElement : finishedWork.ownerDocument.documentElement;
						null !== finishedWork && "" === finishedWork.style.viewTransitionName && (finishedWork.style.viewTransitionName = "none", finishedWork.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(root)"
						}), finishedWork.animate({
							width: [0, 0],
							height: [0, 0]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition"
						}));
						rootViewTransitionNameCanceled = !0;
					}
					viewTransitionCancelableChildren = null;
					break;
				case 5:
					recursivelyTraverseAfterMutationEffects(root, finishedWork);
					break;
				case 4:
					i = viewTransitionContextChanged;
					viewTransitionContextChanged = !1;
					recursivelyTraverseAfterMutationEffects(root, finishedWork);
					viewTransitionContextChanged && (rootViewTransitionAffected = !0);
					viewTransitionContextChanged = i;
					break;
				case 22:
					null === finishedWork.memoizedState && (null !== current.memoizedState ? commitEnterViewTransitions(finishedWork, !1) : recursivelyTraverseAfterMutationEffects(root, finishedWork));
					break;
				case 30:
					i = viewTransitionContextChanged;
					oldName = pushViewTransitionCancelableScope();
					viewTransitionContextChanged = !1;
					recursivelyTraverseAfterMutationEffects(root, finishedWork);
					viewTransitionContextChanged && (finishedWork.flags |= 4);
					var props = finishedWork.memoizedProps, state = finishedWork.stateNode;
					root = getViewTransitionName(props, state);
					state = getViewTransitionName(current.memoizedProps, state);
					var className = getViewTransitionClassName(props.default, props.update);
					"none" === className ? root = !1 : (props = current.memoizedState, current.memoizedState = null, current = finishedWork.child, viewTransitionHostInstanceIdx = 0, root = measureViewTransitionHostInstancesRecursive(finishedWork, current, root, state, className, props, !0), viewTransitionHostInstanceIdx !== (null === props ? 0 : props.length) && (finishedWork.flags |= 32));
					0 !== (finishedWork.flags & 4) && root ? (scheduleViewTransitionEvent(finishedWork, finishedWork.memoizedProps.onUpdate), viewTransitionCancelableChildren = oldName) : null !== oldName && (oldName.push.apply(oldName, viewTransitionCancelableChildren), viewTransitionCancelableChildren = oldName);
					viewTransitionContextChanged = 0 !== (finishedWork.flags & 32) ? !0 : i;
					break;
				default: recursivelyTraverseAfterMutationEffects(root, finishedWork);
			}
		}
		function recursivelyTraverseLayoutEffects(root, parentFiber) {
			if (parentFiber.subtreeFlags & 8772) for (parentFiber = parentFiber.child; null !== parentFiber;) commitLayoutEffectOnFiber(root, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
		}
		function recursivelyTraverseDisappearLayoutEffects(parentFiber, layoutEffectTraversalFlags$jscomp$0) {
			for (parentFiber = parentFiber.child; null !== parentFiber;) {
				var finishedWork = parentFiber, layoutEffectTraversalFlags = layoutEffectTraversalFlags$jscomp$0;
				switch (finishedWork.tag) {
					case 0:
					case 11:
					case 14:
					case 15:
						commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
						recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
						break;
					case 1:
						safelyDetachRef(finishedWork, finishedWork.return);
						var instance = finishedWork.stateNode;
						"function" === typeof instance.componentWillUnmount && safelyCallComponentWillUnmount(finishedWork, finishedWork.return, instance);
						recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
						break;
					case 27: 0 !== (layoutEffectTraversalFlags & 2) && releaseSingletonInstance(finishedWork.stateNode, finishedWork.type, finishedWork.memoizedProps);
					case 5:
						safelyDetachRef(finishedWork, finishedWork.return);
						5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceDeletionEffects(finishedWork);
						recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
						break;
					case 6:
						commitFragmentInstanceDeletionEffects(finishedWork);
						break;
					case 26:
						safelyDetachRef(finishedWork, finishedWork.return);
						instance = finishedWork.stateNode;
						null !== finishedWork.memoizedState || null === instance || offscreenSubtreeWasHidden || instance.parentNode.removeChild(instance);
						recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
						break;
					case 22:
						null === finishedWork.memoizedState && recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
						break;
					case 30:
						safelyDetachRef(finishedWork, finishedWork.return);
						recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
						break;
					case 7: safelyDetachRef(finishedWork, finishedWork.return);
					default: recursivelyTraverseDisappearLayoutEffects(finishedWork, layoutEffectTraversalFlags);
				}
				parentFiber = parentFiber.sibling;
			}
		}
		function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, layoutEffectTraversalFlags) {
			layoutEffectTraversalFlags = 0 !== (parentFiber.subtreeFlags & 8772) ? layoutEffectTraversalFlags : layoutEffectTraversalFlags & -2;
			for (parentFiber = parentFiber.child; null !== parentFiber;) {
				var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags, includeWorkInProgressEffects = 0 !== (layoutEffectTraversalFlags & 1);
				switch (finishedWork.tag) {
					case 0:
					case 11:
					case 15:
						recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
						commitHookEffectListMount(4, finishedWork);
						break;
					case 1:
						recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
						current = finishedWork;
						finishedRoot = current.stateNode;
						if ("function" === typeof finishedRoot.componentDidMount) try {
							finishedRoot.componentDidMount();
						} catch (error) {
							captureCommitPhaseError(current, current.return, error);
						}
						current = finishedWork;
						finishedRoot = current.updateQueue;
						if (null !== finishedRoot) {
							var instance = current.stateNode;
							try {
								var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
								if (null !== hiddenCallbacks) for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0; finishedRoot < hiddenCallbacks.length; finishedRoot++) callCallback(hiddenCallbacks[finishedRoot], instance);
							} catch (error) {
								captureCommitPhaseError(current, current.return, error);
							}
						}
						includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork);
						safelyAttachRef(finishedWork, finishedWork.return);
						break;
					case 27: 0 !== (layoutEffectTraversalFlags & 2) && commitHostSingletonAcquisition(finishedWork);
					case 5:
						5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceInsertionEffects(finishedWork);
						recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
						includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
						safelyAttachRef(finishedWork, finishedWork.return);
						break;
					case 6:
						commitFragmentInstanceInsertionEffects(finishedWork);
						break;
					case 26:
						instance = finishedWork.stateNode;
						null !== finishedWork.memoizedState || null === instance || offscreenSubtreeIsHidden || mountHoistable(getHoistableRoot(instance.ownerDocument), finishedWork.type, instance);
						recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
						includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
						safelyAttachRef(finishedWork, finishedWork.return);
						break;
					case 12:
						recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
						break;
					case 31:
						recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
						includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
						break;
					case 13:
						recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
						includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
						break;
					case 22:
						null === finishedWork.memoizedState && recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
						safelyAttachRef(finishedWork, finishedWork.return);
						break;
					case 30:
						recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
						safelyAttachRef(finishedWork, finishedWork.return);
						break;
					case 7: safelyAttachRef(finishedWork, finishedWork.return);
					default: recursivelyTraverseReappearLayoutEffects(finishedRoot, finishedWork, layoutEffectTraversalFlags);
				}
				parentFiber = parentFiber.sibling;
			}
		}
		function commitOffscreenPassiveMountEffects(current, finishedWork) {
			var previousCache = null;
			null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (previousCache = current.memoizedState.cachePool.pool);
			current = null;
			null !== finishedWork.memoizedState && null !== finishedWork.memoizedState.cachePool && (current = finishedWork.memoizedState.cachePool.pool);
			current !== previousCache && (null != current && current.refCount++, null != previousCache && releaseCache(previousCache));
		}
		function commitCachePassiveMountEffect(current, finishedWork) {
			current = null;
			null !== finishedWork.alternate && (current = finishedWork.alternate.memoizedState.cache);
			finishedWork = finishedWork.memoizedState.cache;
			finishedWork !== current && (finishedWork.refCount++, null != current && releaseCache(current));
		}
		function recursivelyTraversePassiveMountEffects(root, parentFiber, committedLanes, committedTransitions) {
			var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
			if (parentFiber.subtreeFlags & (isViewTransitionEligible ? 10262 : 10256)) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveMountOnFiber(root, parentFiber, committedLanes, committedTransitions), parentFiber = parentFiber.sibling;
			else isViewTransitionEligible && restoreNestedViewTransitions(parentFiber);
		}
		function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
			var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
			isViewTransitionEligible && null === finishedWork.alternate && null !== finishedWork.return && null !== finishedWork.return.alternate && restoreEnterOrExitViewTransitions(finishedWork);
			var flags = finishedWork.flags;
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					flags & 2048 && commitHookEffectListMount(9, finishedWork);
					break;
				case 1:
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					break;
				case 3:
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					isViewTransitionEligible && rootViewTransitionNameCanceled && (finishedRoot = finishedRoot.containerInfo, finishedRoot = 9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, "root" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""), finishedRoot = finishedRoot.ownerDocument.documentElement, null !== finishedRoot && "none" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""));
					flags & 2048 && (flags = null, null !== finishedWork.alternate && (flags = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== flags && (finishedWork.refCount++, null != flags && releaseCache(flags)));
					break;
				case 12:
					if (flags & 2048) {
						recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
						flags = finishedWork.stateNode;
						try {
							var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
							"function" === typeof onPostCommit && onPostCommit(id, null === finishedWork.alternate ? "mount" : "update", flags.passiveEffectDuration, -0);
						} catch (error) {
							captureCommitPhaseError(finishedWork, finishedWork.return, error);
						}
					} else recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					break;
				case 31:
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					break;
				case 13:
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					break;
				case 23: break;
				case 22:
					_finishedWork$memoize2 = finishedWork.stateNode;
					id = finishedWork.alternate;
					null !== finishedWork.memoizedState ? (isViewTransitionEligible && null !== id && null === id.memoizedState && restoreEnterOrExitViewTransitions(id), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork)) : (isViewTransitionEligible && null !== id && null !== id.memoizedState && restoreEnterOrExitViewTransitions(finishedWork), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, 0 !== (finishedWork.subtreeFlags & 10256) || !1)));
					flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
					break;
				case 24:
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
					break;
				case 30:
					isViewTransitionEligible && (flags = finishedWork.alternate, null !== flags && (restoreViewTransitionOnHostInstances(flags.child, !0), restoreViewTransitionOnHostInstances(finishedWork.child, !0)));
					recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
					break;
				default: recursivelyTraversePassiveMountEffects(finishedRoot, finishedWork, committedLanes, committedTransitions);
			}
		}
		function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
			includeWorkInProgressEffects = includeWorkInProgressEffects && (0 !== (parentFiber.subtreeFlags & 10256) || !1);
			for (parentFiber = parentFiber.child; null !== parentFiber;) {
				var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
				switch (finishedWork.tag) {
					case 0:
					case 11:
					case 15:
						recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
						commitHookEffectListMount(8, finishedWork);
						break;
					case 23: break;
					case 22:
						var instance = finishedWork.stateNode;
						null !== finishedWork.memoizedState ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects) : recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects));
						includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
						break;
					case 24:
						recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
						includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
						break;
					default: recursivelyTraverseReconnectPassiveEffects(finishedRoot, finishedWork, committedLanes, committedTransitions, includeWorkInProgressEffects);
				}
				parentFiber = parentFiber.sibling;
			}
		}
		function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
			if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) {
				var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
				switch (finishedWork.tag) {
					case 22:
						recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
						flags & 2048 && commitOffscreenPassiveMountEffects(finishedWork.alternate, finishedWork);
						break;
					case 24:
						recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
						flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
						break;
					default: recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
				}
				parentFiber = parentFiber.sibling;
			}
		}
		var suspenseyCommitFlag = 8192;
		function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
			if (parentFiber.subtreeFlags & suspenseyCommitFlag) for (parentFiber = parentFiber.child; null !== parentFiber;) accumulateSuspenseyCommitOnFiber(parentFiber, committedLanes, suspendedState), parentFiber = parentFiber.sibling;
		}
		function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
			switch (fiber.tag) {
				case 26:
					recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
					fiber.flags & suspenseyCommitFlag && (null !== fiber.memoizedState ? suspendResource(suspendedState, currentHoistableRoot, fiber.memoizedState, fiber.memoizedProps) : (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber)));
					break;
				case 5:
					recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
					fiber.flags & suspenseyCommitFlag && (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber));
					break;
				case 3:
				case 4:
					var previousHoistableRoot = currentHoistableRoot;
					currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
					recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
					currentHoistableRoot = previousHoistableRoot;
					break;
				case 22:
					null === fiber.memoizedState && (previousHoistableRoot = fiber.alternate, null !== previousHoistableRoot && null !== previousHoistableRoot.memoizedState ? (previousHoistableRoot = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState), suspenseyCommitFlag = previousHoistableRoot) : recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState));
					break;
				case 30:
					if (0 !== (fiber.flags & suspenseyCommitFlag) && (previousHoistableRoot = fiber.memoizedProps.name, null != previousHoistableRoot && "auto" !== previousHoistableRoot)) {
						var state = fiber.stateNode;
						state.paired = null;
						null === appearingViewTransitions && (appearingViewTransitions = /* @__PURE__ */ new Map());
						appearingViewTransitions.set(previousHoistableRoot, state);
					}
					recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
					break;
				default: recursivelyAccumulateSuspenseyCommit(fiber, committedLanes, suspendedState);
			}
		}
		function detachAlternateSiblings(parentFiber) {
			var previousFiber = parentFiber.alternate;
			if (null !== previousFiber && (parentFiber = previousFiber.child, null !== parentFiber)) {
				previousFiber.child = null;
				do
					previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
				while (null !== parentFiber);
			}
		}
		function recursivelyTraversePassiveUnmountEffects(parentFiber) {
			var deletions = parentFiber.deletions;
			if (0 !== (parentFiber.flags & 16)) {
				if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
					var childToDelete = deletions[i];
					nextEffect = childToDelete;
					commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
				}
				detachAlternateSiblings(parentFiber);
			}
			if (parentFiber.subtreeFlags & 10256) for (parentFiber = parentFiber.child; null !== parentFiber;) commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
		}
		function commitPassiveUnmountOnFiber(finishedWork) {
			switch (finishedWork.tag) {
				case 0:
				case 11:
				case 15:
					recursivelyTraversePassiveUnmountEffects(finishedWork);
					finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
					break;
				case 3:
					recursivelyTraversePassiveUnmountEffects(finishedWork);
					break;
				case 12:
					recursivelyTraversePassiveUnmountEffects(finishedWork);
					break;
				case 22:
					var instance = finishedWork.stateNode;
					null !== finishedWork.memoizedState && instance._visibility & 2 && (null === finishedWork.return || 13 !== finishedWork.return.tag) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
					break;
				default: recursivelyTraversePassiveUnmountEffects(finishedWork);
			}
		}
		function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
			var deletions = parentFiber.deletions;
			if (0 !== (parentFiber.flags & 16)) {
				if (null !== deletions) for (var i = 0; i < deletions.length; i++) {
					var childToDelete = deletions[i];
					nextEffect = childToDelete;
					commitPassiveUnmountEffectsInsideOfDeletedTree_begin(childToDelete, parentFiber);
				}
				detachAlternateSiblings(parentFiber);
			}
			for (parentFiber = parentFiber.child; null !== parentFiber;) {
				deletions = parentFiber;
				switch (deletions.tag) {
					case 0:
					case 11:
					case 15:
						commitHookEffectListUnmount(8, deletions, deletions.return);
						recursivelyTraverseDisconnectPassiveEffects(deletions);
						break;
					case 22:
						i = deletions.stateNode;
						i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
						break;
					default: recursivelyTraverseDisconnectPassiveEffects(deletions);
				}
				parentFiber = parentFiber.sibling;
			}
		}
		function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
			for (; null !== nextEffect;) {
				var fiber = nextEffect;
				switch (fiber.tag) {
					case 0:
					case 11:
					case 15:
						commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
						break;
					case 23:
					case 22:
						if (null !== fiber.memoizedState && null !== fiber.memoizedState.cachePool) {
							var cache = fiber.memoizedState.cachePool.pool;
							null != cache && cache.refCount++;
						}
						break;
					case 24: releaseCache(fiber.memoizedState.cache);
				}
				cache = fiber.child;
				if (null !== cache) cache.return = fiber, nextEffect = cache;
				else a: for (fiber = deletedSubtreeRoot; null !== nextEffect;) {
					cache = nextEffect;
					var sibling = cache.sibling, returnFiber = cache.return;
					detachFiberAfterEffects(cache);
					if (cache === fiber) {
						nextEffect = null;
						break a;
					}
					if (null !== sibling) {
						sibling.return = returnFiber;
						nextEffect = sibling;
						break a;
					}
					nextEffect = returnFiber;
				}
			}
		}
		var DefaultAsyncDispatcher = {
			getCacheForType: function(resourceType) {
				var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
				void 0 === cacheForType && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType));
				return cacheForType;
			},
			cacheSignal: function() {
				return readContext(CacheContext).controller.signal;
			}
		};
		var PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map;
		var executionContext = 0;
		var workInProgressRoot = null;
		var workInProgress = null;
		var workInProgressRootRenderLanes = 0;
		var workInProgressSuspendedReason = 0;
		var workInProgressThrownValue = null;
		var workInProgressRootDidSkipSuspendedSiblings = !1;
		var workInProgressRootIsPrerendering = !1;
		var workInProgressRootDidAttachPingListener = !1;
		var entangledRenderLanes = 0;
		var workInProgressRootExitStatus = 0;
		var workInProgressRootSkippedLanes = 0;
		var workInProgressRootInterleavedUpdatedLanes = 0;
		var workInProgressRootPingedLanes = 0;
		var workInProgressDeferredLane = 0;
		var workInProgressSuspendedRetryLanes = 0;
		var workInProgressRootConcurrentErrors = null;
		var workInProgressRootRecoverableErrors = null;
		var workInProgressRootDidIncludeRecursiveRenderUpdate = !1;
		var globalMostRecentFallbackTime = 0;
		var globalMostRecentTransitionTime = 0;
		var workInProgressRootRenderTargetTime = 1e400;
		var workInProgressTransitions = null;
		var legacyErrorBoundariesThatAlreadyFailed = null;
		var pendingEffectsStatus = 0;
		var pendingEffectsRoot = null;
		var pendingFinishedWork = null;
		var pendingEffectsLanes = 0;
		var pendingEffectsRemainingLanes = 0;
		var pendingPassiveTransitions = null;
		var pendingRecoverableErrors = null;
		var pendingViewTransition = null;
		var pendingViewTransitionEvents = null;
		var pendingTransitionTypes = null;
		var nestedUpdateCount = 0;
		var rootWithNestedUpdates = null;
		function requestUpdateLane() {
			return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : null !== ReactSharedInternals.T ? requestTransitionLane() : resolveUpdatePriority();
		}
		function requestDeferredLane() {
			if (0 === workInProgressDeferredLane) if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
				var lane = nextTransitionDeferredLane;
				nextTransitionDeferredLane <<= 1;
				0 === (nextTransitionDeferredLane & 3932160) && (nextTransitionDeferredLane = 262144);
				workInProgressDeferredLane = lane;
			} else workInProgressDeferredLane = 536870912;
			lane = suspenseHandlerStackCursor.current;
			null !== lane && (lane.flags |= 32);
			return workInProgressDeferredLane;
		}
		function scheduleViewTransitionEvent(fiber, callback) {
			if (null != callback) {
				var state = fiber.stateNode, instance = state.ref;
				null === instance && (instance = state.ref = createViewTransitionInstance(getViewTransitionName(fiber.memoizedProps, state)));
				null === pendingViewTransitionEvents && (pendingViewTransitionEvents = []);
				pendingViewTransitionEvents.push(callback.bind(null, instance));
			}
		}
		function scheduleUpdateOnFiber(root, fiber, lane) {
			if (root === workInProgressRoot && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) prepareFreshStack(root, 0), markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
			markRootUpdated$1(root, lane);
			if (0 === (executionContext & 2) || root !== workInProgressRoot) root === workInProgressRoot && (0 === (executionContext & 2) && (workInProgressRootInterleavedUpdatedLanes |= lane), 4 === workInProgressRootExitStatus && markRootSuspended(root, workInProgressRootRenderLanes, workInProgressDeferredLane, !1)), ensureRootIsScheduled(root);
		}
		function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
			if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
			var shouldTimeSlice = !forceSync && 0 === (lanes & 127) && 0 === (lanes & root$jscomp$0.expiredLanes) || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, !0), renderWasConcurrent = shouldTimeSlice;
			do {
				if (0 === exitStatus) {
					workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, !1);
					break;
				} else {
					forceSync = root$jscomp$0.current.alternate;
					if (renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
						exitStatus = renderRootSync(root$jscomp$0, lanes, !1);
						renderWasConcurrent = !1;
						continue;
					}
					if (2 === exitStatus) {
						renderWasConcurrent = lanes;
						if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent) var JSCompiler_inline_result = 0;
						else JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = 0 !== JSCompiler_inline_result ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
						if (0 !== JSCompiler_inline_result) {
							lanes = JSCompiler_inline_result;
							a: {
								var root = root$jscomp$0;
								exitStatus = workInProgressRootConcurrentErrors;
								var wasRootDehydrated = root.current.memoizedState.isDehydrated;
								wasRootDehydrated && (prepareFreshStack(root, JSCompiler_inline_result).flags |= 256);
								JSCompiler_inline_result = renderRootSync(root, JSCompiler_inline_result, !1);
								if (2 !== JSCompiler_inline_result && 6 !== JSCompiler_inline_result) {
									if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
										root.errorRecoveryDisabledLanes |= renderWasConcurrent;
										workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent;
										exitStatus = 4;
										break a;
									}
									renderWasConcurrent = workInProgressRootRecoverableErrors;
									workInProgressRootRecoverableErrors = exitStatus;
									null !== renderWasConcurrent && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(workInProgressRootRecoverableErrors, renderWasConcurrent));
								}
								exitStatus = JSCompiler_inline_result;
							}
							renderWasConcurrent = !1;
							if (2 !== exitStatus) continue;
						}
					}
					if (1 === exitStatus) {
						prepareFreshStack(root$jscomp$0, 0);
						markRootSuspended(root$jscomp$0, lanes, 0, !0);
						break;
					}
					a: {
						shouldTimeSlice = root$jscomp$0;
						renderWasConcurrent = exitStatus;
						switch (renderWasConcurrent) {
							case 0:
							case 1: throw Error(formatProdErrorMessage(345));
							case 4: if ((lanes & 4194048) !== lanes && (lanes & 62914560) !== lanes) break;
							case 6:
								markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
								break a;
							case 2:
								workInProgressRootRecoverableErrors = null;
								break;
							case 3:
							case 5: break;
							default: throw Error(formatProdErrorMessage(329));
						}
						if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
							markRootSuspended(shouldTimeSlice, lanes, workInProgressDeferredLane, !workInProgressRootDidSkipSuspendedSiblings);
							if (0 !== getNextLanes(shouldTimeSlice, 0, !0)) break a;
							pendingEffectsLanes = lanes;
							shouldTimeSlice.timeoutHandle = scheduleTimeout(completeRootWhenReady.bind(null, shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, "Throttled", -0, 0), exitStatus);
							break a;
						}
						completeRootWhenReady(shouldTimeSlice, forceSync, workInProgressRootRecoverableErrors, workInProgressTransitions, workInProgressRootDidIncludeRecursiveRenderUpdate, lanes, workInProgressDeferredLane, workInProgressRootInterleavedUpdatedLanes, workInProgressSuspendedRetryLanes, workInProgressRootDidSkipSuspendedSiblings, renderWasConcurrent, null, -0, 0);
					}
				}
				break;
			} while (1);
			ensureRootIsScheduled(root$jscomp$0);
		}
		function completeRootWhenReady(root, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
			root.timeoutHandle = -1;
			var subtreeFlags = finishedWork.subtreeFlags, isViewTransitionEligible = (lanes & 335544064) === lanes;
			suspendedCommitReason = null;
			if (isViewTransitionEligible || subtreeFlags & 8192 || 16785408 === (subtreeFlags & 16785408)) {
				if (suspendedCommitReason = {
					stylesheets: null,
					count: 0,
					imgCount: 0,
					imgBytes: 0,
					suspenseyImages: [],
					waitingForImages: !0,
					waitingForViewTransition: !1,
					unsuspend: noop$1
				}, appearingViewTransitions = null, accumulateSuspenseyCommitOnFiber(finishedWork, lanes, suspendedCommitReason), isViewTransitionEligible && (subtreeFlags = suspendedCommitReason, isViewTransitionEligible = root.containerInfo, isViewTransitionEligible = (9 === isViewTransitionEligible.nodeType ? isViewTransitionEligible : isViewTransitionEligible.ownerDocument).__reactViewTransition, null != isViewTransitionEligible && (subtreeFlags.count++, subtreeFlags.waitingForViewTransition = !0, subtreeFlags = onUnsuspend.bind(subtreeFlags), isViewTransitionEligible.finished.then(subtreeFlags, subtreeFlags))), subtreeFlags = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0, subtreeFlags = waitForCommitToBeReady(suspendedCommitReason, subtreeFlags), null !== subtreeFlags) {
					pendingEffectsLanes = lanes;
					root.cancelPendingCommit = subtreeFlags(completeRoot.bind(null, root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, null, completedRenderStartTime, completedRenderEndTime));
					markRootSuspended(root, lanes, spawnedLane, !didSkipSuspendedSiblings);
					return;
				}
			}
			completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason);
		}
		function isRenderConsistentWithExternalStores(finishedWork) {
			for (var node = finishedWork;;) {
				var tag = node.tag;
				if ((0 === tag || 11 === tag || 15 === tag) && node.flags & 16384 && (tag = node.updateQueue, null !== tag && (tag = tag.stores, null !== tag))) for (var i = 0; i < tag.length; i++) {
					var check = tag[i], getSnapshot = check.getSnapshot;
					check = check.value;
					try {
						if (!objectIs(getSnapshot(), check)) return !1;
					} catch (error) {
						return !1;
					}
				}
				tag = node.child;
				if (node.subtreeFlags & 16384 && null !== tag) tag.return = node, node = tag;
				else {
					if (node === finishedWork) break;
					for (; null === node.sibling;) {
						if (null === node.return || node.return === finishedWork) return !0;
						node = node.return;
					}
					node.sibling.return = node.return;
					node = node.sibling;
				}
			}
			return !0;
		}
		function markRootSuspended(root, suspendedLanes, spawnedLane, didAttemptEntireTree) {
			suspendedLanes = getEntangledLanes(root, suspendedLanes);
			suspendedLanes &= ~workInProgressRootPingedLanes;
			suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
			root.suspendedLanes |= suspendedLanes;
			root.pingedLanes &= ~suspendedLanes;
			didAttemptEntireTree && (root.warmLanes |= suspendedLanes);
			didAttemptEntireTree = root.expirationTimes;
			for (var lanes = suspendedLanes; 0 < lanes;) {
				var index$6 = 31 - clz32(lanes), lane = 1 << index$6;
				didAttemptEntireTree[index$6] = -1;
				lanes &= ~lane;
			}
			0 !== spawnedLane && markSpawnedDeferredLane(root, spawnedLane, suspendedLanes);
		}
		function flushSyncWork$1() {
			return 0 === (executionContext & 6) ? (flushSyncWorkAcrossRoots_impl(0, !1), !1) : !0;
		}
		function resetWorkInProgressStack() {
			if (null !== workInProgress) {
				if (0 === workInProgressSuspendedReason) var interruptedWork = workInProgress.return;
				else interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
				for (; null !== interruptedWork;) unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
				workInProgress = null;
			}
		}
		function prepareFreshStack(root, lanes) {
			var timeoutHandle = root.timeoutHandle;
			-1 !== timeoutHandle && (root.timeoutHandle = -1, cancelTimeout(timeoutHandle));
			timeoutHandle = root.cancelPendingCommit;
			null !== timeoutHandle && (root.cancelPendingCommit = null, timeoutHandle());
			pendingEffectsLanes = 0;
			resetWorkInProgressStack();
			workInProgressRoot = root;
			workInProgress = timeoutHandle = createWorkInProgress(root.current, null);
			workInProgressRootRenderLanes = lanes;
			workInProgressSuspendedReason = 0;
			workInProgressThrownValue = null;
			workInProgressRootDidSkipSuspendedSiblings = !1;
			workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
			workInProgressRootDidAttachPingListener = !1;
			workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0;
			workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null;
			workInProgressRootDidIncludeRecursiveRenderUpdate = !1;
			entangledRenderLanes = getEntangledLanes(root, lanes);
			finishQueueingConcurrentUpdates();
			return timeoutHandle;
		}
		function handleThrow(root, thrownValue) {
			currentlyRenderingFiber = null;
			ReactSharedInternals.H = ContextOnlyDispatcher;
			thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : null !== thrownValue && "object" === typeof thrownValue && "function" === typeof thrownValue.then ? 6 : 1;
			workInProgressThrownValue = thrownValue;
			null === workInProgress && (workInProgressRootExitStatus = 1, logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current)));
		}
		function shouldRemainOnPreviousScreen() {
			var handler = suspenseHandlerStackCursor.current;
			return null === handler ? !0 : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? null === shellBoundary ? !0 : !1 : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || 0 !== (workInProgressRootRenderLanes & 536870912) ? handler === shellBoundary : !1;
		}
		function pushDispatcher() {
			var prevDispatcher = ReactSharedInternals.H;
			ReactSharedInternals.H = ContextOnlyDispatcher;
			return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
		}
		function pushAsyncDispatcher() {
			var prevAsyncDispatcher = ReactSharedInternals.A;
			ReactSharedInternals.A = DefaultAsyncDispatcher;
			return prevAsyncDispatcher;
		}
		function renderDidSuspendDelayIfPossible() {
			workInProgressRootExitStatus = 4;
			workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && null !== suspenseHandlerStackCursor.current || (workInProgressRootIsPrerendering = !0);
			0 === (workInProgressRootSkippedLanes & 0x7ffffff) && 0 === (workInProgressRootInterleavedUpdatedLanes & 0x7ffffff) || null === workInProgressRoot || markRootSuspended(workInProgressRoot, workInProgressRootRenderLanes, workInProgressDeferredLane, !1);
		}
		function renderRootSync(root, lanes, shouldYieldForPrerendering) {
			var prevExecutionContext = executionContext;
			executionContext |= 2;
			var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
			if (workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes) workInProgressTransitions = null, prepareFreshStack(root, lanes);
			lanes = !1;
			var exitStatus = workInProgressRootExitStatus;
			a: do
				try {
					if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
						var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
						switch (workInProgressSuspendedReason) {
							case 8:
								resetWorkInProgressStack();
								exitStatus = 6;
								break a;
							case 3:
							case 2:
							case 9:
							case 6:
								null === suspenseHandlerStackCursor.current && (lanes = !0);
								var reason = workInProgressSuspendedReason;
								workInProgressSuspendedReason = 0;
								workInProgressThrownValue = null;
								throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
								if (shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
									exitStatus = 0;
									break a;
								}
								break;
							default: reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, reason);
						}
					}
					workLoopSync();
					exitStatus = workInProgressRootExitStatus;
					break;
				} catch (thrownValue$184) {
					handleThrow(root, thrownValue$184);
				}
			while (1);
			lanes && root.shellSuspendCounter++;
			lastContextDependency = currentlyRenderingFiber$1 = null;
			executionContext = prevExecutionContext;
			ReactSharedInternals.H = prevDispatcher;
			ReactSharedInternals.A = prevAsyncDispatcher;
			null === workInProgress && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates());
			return exitStatus;
		}
		function workLoopSync() {
			for (; null !== workInProgress;) performUnitOfWork(workInProgress);
		}
		function renderRootConcurrent(root, lanes) {
			var prevExecutionContext = executionContext;
			executionContext |= 2;
			var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
			workInProgressRoot !== root || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root, lanes);
			a: do
				try {
					if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
						lanes = workInProgress;
						var thrownValue = workInProgressThrownValue;
						b: switch (workInProgressSuspendedReason) {
							case 1:
								workInProgressSuspendedReason = 0;
								workInProgressThrownValue = null;
								throwAndUnwindWorkLoop(root, lanes, thrownValue, 1);
								break;
							case 2:
							case 9:
								if (isThenableResolved(thrownValue)) {
									workInProgressSuspendedReason = 0;
									workInProgressThrownValue = null;
									replaySuspendedUnitOfWork(lanes);
									break;
								}
								lanes = function() {
									2 !== workInProgressSuspendedReason && 9 !== workInProgressSuspendedReason || workInProgressRoot !== root || (workInProgressSuspendedReason = 7);
									ensureRootIsScheduled(root);
								};
								thrownValue.then(lanes, lanes);
								break a;
							case 3:
								workInProgressSuspendedReason = 7;
								break a;
							case 4:
								workInProgressSuspendedReason = 5;
								break a;
							case 7:
								isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root, lanes, thrownValue, 7));
								break;
							case 5:
								var resource = null;
								switch (workInProgress.tag) {
									case 26: resource = workInProgress.memoizedState;
									case 5:
									case 27:
										var hostFiber = workInProgress;
										if (resource ? preloadResource(resource) : hostFiber.stateNode.complete) {
											workInProgressSuspendedReason = 0;
											workInProgressThrownValue = null;
											var sibling = hostFiber.sibling;
											if (null !== sibling) workInProgress = sibling;
											else {
												var returnFiber = hostFiber.return;
												null !== returnFiber ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
											}
											break b;
										}
								}
								workInProgressSuspendedReason = 0;
								workInProgressThrownValue = null;
								throwAndUnwindWorkLoop(root, lanes, thrownValue, 5);
								break;
							case 6:
								workInProgressSuspendedReason = 0;
								workInProgressThrownValue = null;
								throwAndUnwindWorkLoop(root, lanes, thrownValue, 6);
								break;
							case 8:
								resetWorkInProgressStack();
								workInProgressRootExitStatus = 6;
								break a;
							default: throw Error(formatProdErrorMessage(462));
						}
					}
					workLoopConcurrentByScheduler();
					break;
				} catch (thrownValue$186) {
					handleThrow(root, thrownValue$186);
				}
			while (1);
			lastContextDependency = currentlyRenderingFiber$1 = null;
			ReactSharedInternals.H = prevDispatcher;
			ReactSharedInternals.A = prevAsyncDispatcher;
			executionContext = prevExecutionContext;
			if (null !== workInProgress) return 0;
			workInProgressRoot = null;
			workInProgressRootRenderLanes = 0;
			finishQueueingConcurrentUpdates();
			return workInProgressRootExitStatus;
		}
		function workLoopConcurrentByScheduler() {
			for (; null !== workInProgress && !shouldYield();) performUnitOfWork(workInProgress);
		}
		function performUnitOfWork(unitOfWork) {
			var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
			unitOfWork.memoizedProps = unitOfWork.pendingProps;
			null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
		}
		function replaySuspendedUnitOfWork(unitOfWork) {
			var next = unitOfWork;
			var current = next.alternate;
			switch (next.tag) {
				case 15:
				case 0:
					next = replayFunctionComponent(current, next, next.pendingProps, next.type, void 0, workInProgressRootRenderLanes);
					break;
				case 11:
					next = replayFunctionComponent(current, next, next.pendingProps, next.type.render, next.ref, workInProgressRootRenderLanes);
					break;
				case 5:
					resetHooksOnUnwind(next);
					var fiber = next;
					fiber === hydrationParentFiber && (isHydrating ? (popToNextHostParent(fiber), 5 === fiber.tag && null != fiber.stateNode && (nextHydratableInstance = fiber.stateNode)) : (popToNextHostParent(fiber), isHydrating = !0));
				default: unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
			}
			unitOfWork.memoizedProps = unitOfWork.pendingProps;
			null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
		}
		function throwAndUnwindWorkLoop(root, unitOfWork, thrownValue, suspendedReason) {
			lastContextDependency = currentlyRenderingFiber$1 = null;
			resetHooksOnUnwind(unitOfWork);
			thenableState$1 = null;
			thenableIndexCounter$1 = 0;
			var returnFiber = unitOfWork.return;
			try {
				if (throwException(root, returnFiber, unitOfWork, thrownValue, workInProgressRootRenderLanes)) {
					workInProgressRootExitStatus = 1;
					logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
					workInProgress = null;
					return;
				}
			} catch (error) {
				if (null !== returnFiber) throw workInProgress = returnFiber, error;
				workInProgressRootExitStatus = 1;
				logUncaughtError(root, createCapturedValueAtFiber(thrownValue, root.current));
				workInProgress = null;
				return;
			}
			if (unitOfWork.flags & 32768) {
				if (isHydrating || 1 === suspendedReason) root = !0;
				else if (workInProgressRootIsPrerendering || 0 !== (workInProgressRootRenderLanes & 536870912)) root = !1;
				else if (workInProgressRootDidSkipSuspendedSiblings = root = !0, 2 === suspendedReason || 9 === suspendedReason || 3 === suspendedReason || 6 === suspendedReason) suspendedReason = suspenseHandlerStackCursor.current, null !== suspendedReason && 13 === suspendedReason.tag && (suspendedReason.flags |= 16384);
				unwindUnitOfWork(unitOfWork, root);
			} else completeUnitOfWork(unitOfWork);
		}
		function completeUnitOfWork(unitOfWork) {
			var completedWork = unitOfWork;
			do {
				if (0 !== (completedWork.flags & 32768)) {
					unwindUnitOfWork(completedWork, workInProgressRootDidSkipSuspendedSiblings);
					return;
				}
				unitOfWork = completedWork.return;
				var next = completeWork(completedWork.alternate, completedWork, entangledRenderLanes);
				if (null !== next) {
					workInProgress = next;
					return;
				}
				completedWork = completedWork.sibling;
				if (null !== completedWork) {
					workInProgress = completedWork;
					return;
				}
				workInProgress = completedWork = unitOfWork;
			} while (null !== completedWork);
			0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
		}
		function unwindUnitOfWork(unitOfWork, skipSiblings) {
			do {
				var next = unwindWork(unitOfWork.alternate, unitOfWork);
				if (null !== next) {
					next.flags &= 32767;
					workInProgress = next;
					return;
				}
				next = unitOfWork.return;
				null !== next && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null);
				if (!skipSiblings && (unitOfWork = unitOfWork.sibling, null !== unitOfWork)) {
					workInProgress = unitOfWork;
					return;
				}
				workInProgress = unitOfWork = next;
			} while (null !== unitOfWork);
			workInProgressRootExitStatus = 6;
			workInProgress = null;
		}
		function completeRoot(root, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedState) {
			root.cancelPendingCommit = null;
			do
				flushPendingEffects();
			while (0 !== pendingEffectsStatus);
			if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
			if (null !== finishedWork) {
				if (finishedWork === root.current) throw Error(formatProdErrorMessage(177));
				root === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0);
				pendingFinishedWork = finishedWork;
				pendingEffectsRoot = root;
				pendingEffectsLanes = lanes;
				pendingPassiveTransitions = transitions;
				pendingRecoverableErrors = recoverableErrors;
				commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState);
			}
		}
		function commitRoot(root, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState) {
			var remainingLanes = finishedWork.lanes | finishedWork.childLanes;
			pendingEffectsRemainingLanes = remainingLanes;
			remainingLanes |= concurrentlyUpdatedLanes;
			markRootFinished(root, lanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes);
			pendingViewTransitionEvents = null;
			(lanes & 335544064) === lanes ? (pendingTransitionTypes = claimQueuedTransitionTypes(root), spawnedLane = 10262) : (pendingTransitionTypes = null, spawnedLane = 10256);
			0 !== (finishedWork.subtreeFlags & spawnedLane) || 0 !== (finishedWork.flags & spawnedLane) ? (root.callbackNode = null, root.callbackPriority = 0, scheduleCallback$1(NormalPriority$1, function() {
				flushPassiveEffects();
				return null;
			})) : (root.callbackNode = null, root.callbackPriority = 0);
			shouldStartViewTransition = !1;
			spawnedLane = 0 !== (finishedWork.flags & 13878);
			if (0 !== (finishedWork.subtreeFlags & 13878) || spawnedLane) {
				spawnedLane = ReactSharedInternals.T;
				ReactSharedInternals.T = null;
				updatedLanes = ReactDOMSharedInternals.p;
				ReactDOMSharedInternals.p = 2;
				suspendedRetryLanes = executionContext;
				executionContext |= 4;
				try {
					commitBeforeMutationEffects(root, finishedWork, lanes);
				} finally {
					executionContext = suspendedRetryLanes, ReactDOMSharedInternals.p = updatedLanes, ReactSharedInternals.T = spawnedLane;
				}
			}
			pendingEffectsStatus = 1;
			shouldStartViewTransition ? pendingViewTransition = startViewTransition(suspendedState, root.containerInfo, pendingTransitionTypes, flushMutationEffects, flushLayoutEffects, flushAfterMutationEffects, flushSpawnedWork, flushPassiveEffects, reportViewTransitionError, null, null) : (flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork());
		}
		function reportViewTransitionError(error) {
			if (0 !== pendingEffectsStatus) (0, pendingEffectsRoot.onRecoverableError)(error, { componentStack: null });
		}
		function flushAfterMutationEffects() {
			3 === pendingEffectsStatus && (pendingEffectsStatus = 0, commitAfterMutationEffectsOnFiber(pendingFinishedWork, pendingEffectsRoot), pendingEffectsStatus = 4);
		}
		function flushMutationEffects() {
			if (1 === pendingEffectsStatus) {
				pendingEffectsStatus = 0;
				var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
				if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
					rootMutationHasEffect = ReactSharedInternals.T;
					ReactSharedInternals.T = null;
					var previousPriority = ReactDOMSharedInternals.p;
					ReactDOMSharedInternals.p = 2;
					var prevExecutionContext = executionContext;
					executionContext |= 4;
					try {
						inUpdateViewTransition = rootViewTransitionAffected = !1;
						commitMutationEffectsOnFiber(finishedWork, root, lanes);
						lanes = selectionInformation;
						var curFocusedElem = getActiveElementDeep(root.containerInfo), priorFocusedElem = lanes.focusedElem, priorSelectionRange = lanes.selectionRange;
						if (curFocusedElem !== priorFocusedElem && priorFocusedElem && priorFocusedElem.ownerDocument && containsNode(priorFocusedElem.ownerDocument.documentElement, priorFocusedElem)) {
							if (null !== priorSelectionRange && hasSelectionCapabilities(priorFocusedElem)) {
								var start = priorSelectionRange.start, end = priorSelectionRange.end;
								void 0 === end && (end = start);
								if ("selectionStart" in priorFocusedElem) priorFocusedElem.selectionStart = start, priorFocusedElem.selectionEnd = Math.min(end, priorFocusedElem.value.length);
								else {
									var doc = priorFocusedElem.ownerDocument || document, win = doc && doc.defaultView || window;
									if (win.getSelection) {
										var selection = win.getSelection(), length = priorFocusedElem.textContent.length, start$jscomp$0 = Math.min(priorSelectionRange.start, length), end$jscomp$0 = void 0 === priorSelectionRange.end ? start$jscomp$0 : Math.min(priorSelectionRange.end, length);
										!selection.extend && start$jscomp$0 > end$jscomp$0 && (curFocusedElem = end$jscomp$0, end$jscomp$0 = start$jscomp$0, start$jscomp$0 = curFocusedElem);
										var startMarker = getNodeForCharacterOffset(priorFocusedElem, start$jscomp$0), endMarker = getNodeForCharacterOffset(priorFocusedElem, end$jscomp$0);
										if (startMarker && endMarker && (1 !== selection.rangeCount || selection.anchorNode !== startMarker.node || selection.anchorOffset !== startMarker.offset || selection.focusNode !== endMarker.node || selection.focusOffset !== endMarker.offset)) {
											var range = doc.createRange();
											range.setStart(startMarker.node, startMarker.offset);
											selection.removeAllRanges();
											start$jscomp$0 > end$jscomp$0 ? (selection.addRange(range), selection.extend(endMarker.node, endMarker.offset)) : (range.setEnd(endMarker.node, endMarker.offset), selection.addRange(range));
										}
									}
								}
							}
							doc = [];
							for (selection = priorFocusedElem; selection = selection.parentNode;) 1 === selection.nodeType && doc.push({
								element: selection,
								left: selection.scrollLeft,
								top: selection.scrollTop
							});
							"function" === typeof priorFocusedElem.focus && priorFocusedElem.focus();
							for (priorFocusedElem = 0; priorFocusedElem < doc.length; priorFocusedElem++) {
								var info = doc[priorFocusedElem];
								info.element.scrollLeft = info.left;
								info.element.scrollTop = info.top;
							}
						}
						_enabled = !!eventsEnabled;
						selectionInformation = eventsEnabled = null;
					} finally {
						executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootMutationHasEffect;
					}
				}
				root.current = finishedWork;
				pendingEffectsStatus = 2;
			}
		}
		function flushLayoutEffects() {
			if (2 === pendingEffectsStatus) {
				pendingEffectsStatus = 0;
				var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
				if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
					rootHasLayoutEffect = ReactSharedInternals.T;
					ReactSharedInternals.T = null;
					var previousPriority = ReactDOMSharedInternals.p;
					ReactDOMSharedInternals.p = 2;
					var prevExecutionContext = executionContext;
					executionContext |= 4;
					try {
						commitLayoutEffectOnFiber(root, finishedWork.alternate, finishedWork);
					} finally {
						executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootHasLayoutEffect;
					}
				}
				pendingEffectsStatus = 3;
			}
		}
		function flushSpawnedWork() {
			if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
				pendingEffectsStatus = 0;
				var committedViewTransition = pendingViewTransition;
				pendingViewTransition = null;
				requestPaint();
				var root = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors, passiveSubtreeMask = (lanes & 335544064) === lanes ? 10262 : 10256;
				0 !== (finishedWork.subtreeFlags & passiveSubtreeMask) || 0 !== (finishedWork.flags & passiveSubtreeMask) ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root, root.pendingLanes));
				passiveSubtreeMask = root.pendingLanes;
				0 === passiveSubtreeMask && (legacyErrorBoundariesThatAlreadyFailed = null);
				lanesToEventPriority(lanes);
				finishedWork = finishedWork.stateNode;
				if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot) try {
					injectedHook.onCommitFiberRoot(rendererID, finishedWork, void 0, 128 === (finishedWork.current.flags & 128));
				} catch (err) {}
				if (null !== recoverableErrors) {
					finishedWork = ReactSharedInternals.T;
					passiveSubtreeMask = ReactDOMSharedInternals.p;
					ReactDOMSharedInternals.p = 2;
					ReactSharedInternals.T = null;
					try {
						for (var onRecoverableError = root.onRecoverableError, i = 0; i < recoverableErrors.length; i++) {
							var recoverableError = recoverableErrors[i];
							onRecoverableError(recoverableError.value, { componentStack: recoverableError.stack });
						}
					} finally {
						ReactSharedInternals.T = finishedWork, ReactDOMSharedInternals.p = passiveSubtreeMask;
					}
				}
				recoverableErrors = pendingViewTransitionEvents;
				onRecoverableError = pendingTransitionTypes;
				pendingTransitionTypes = null;
				if (null !== recoverableErrors && (pendingViewTransitionEvents = null, null === onRecoverableError && (onRecoverableError = []), null !== committedViewTransition)) for (recoverableError = 0; recoverableError < recoverableErrors.length; recoverableError++) finishedWork = (0, recoverableErrors[recoverableError])(onRecoverableError), void 0 !== finishedWork && committedViewTransition.finished.finally(finishedWork);
				0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
				ensureRootIsScheduled(root);
				passiveSubtreeMask = root.pendingLanes;
				0 !== (lanes & 261930) && 0 !== (passiveSubtreeMask & 42) ? root === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root) : (nestedUpdateCount = 0, rootWithNestedUpdates = null);
				flushSyncWorkAcrossRoots_impl(0, !1);
			}
		}
		function releaseRootPooledCache(root, remainingLanes) {
			0 === (root.pooledCacheLanes &= remainingLanes) && (remainingLanes = root.pooledCache, null != remainingLanes && (root.pooledCache = null, releaseCache(remainingLanes)));
		}
		function flushPendingEffects() {
			null !== pendingViewTransition && (pendingViewTransition.skipTransition(), pendingViewTransition = null);
			flushMutationEffects();
			flushLayoutEffects();
			flushSpawnedWork();
			return flushPassiveEffects();
		}
		function flushPassiveEffects() {
			if (5 !== pendingEffectsStatus) return !1;
			var root = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
			pendingEffectsRemainingLanes = 0;
			var renderPriority = lanesToEventPriority(pendingEffectsLanes), prevTransition = ReactSharedInternals.T, previousPriority = ReactDOMSharedInternals.p;
			try {
				ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
				ReactSharedInternals.T = null;
				renderPriority = pendingPassiveTransitions;
				pendingPassiveTransitions = null;
				var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
				pendingEffectsStatus = 0;
				pendingFinishedWork = pendingEffectsRoot = null;
				pendingEffectsLanes = 0;
				if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
				var prevExecutionContext = executionContext;
				executionContext |= 4;
				commitPassiveUnmountOnFiber(root$jscomp$0.current);
				commitPassiveMountOnFiber(root$jscomp$0, root$jscomp$0.current, lanes, renderPriority);
				executionContext = prevExecutionContext;
				flushSyncWorkAcrossRoots_impl(0, !1);
				if (injectedHook && "function" === typeof injectedHook.onPostCommitFiberRoot) try {
					injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
				} catch (err) {}
				return !0;
			} finally {
				ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition, releaseRootPooledCache(root, remainingLanes);
			}
		}
		function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
			sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
			sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
			rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
			null !== rootFiber && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
		}
		function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
			if (3 === sourceFiber.tag) captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
			else for (; null !== nearestMountedAncestor;) {
				if (3 === nearestMountedAncestor.tag) {
					captureCommitPhaseErrorOnRoot(nearestMountedAncestor, sourceFiber, error);
					break;
				} else if (1 === nearestMountedAncestor.tag) {
					var instance = nearestMountedAncestor.stateNode;
					if ("function" === typeof nearestMountedAncestor.type.getDerivedStateFromError || "function" === typeof instance.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
						sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
						error = createClassErrorUpdate(2);
						instance = enqueueUpdate(nearestMountedAncestor, error, 2);
						null !== instance && (initializeClassErrorUpdate(error, instance, nearestMountedAncestor, sourceFiber), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
						break;
					}
				}
				nearestMountedAncestor = nearestMountedAncestor.return;
			}
		}
		function attachPingListener(root, wakeable, lanes) {
			var pingCache = root.pingCache;
			if (null === pingCache) {
				pingCache = root.pingCache = new PossiblyWeakMap();
				var threadIDs = /* @__PURE__ */ new Set();
				pingCache.set(wakeable, threadIDs);
			} else threadIDs = pingCache.get(wakeable), void 0 === threadIDs && (threadIDs = /* @__PURE__ */ new Set(), pingCache.set(wakeable, threadIDs));
			threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = !0, threadIDs.add(lanes), root = pingSuspendedRoot.bind(null, root, wakeable, lanes), wakeable.then(root, root));
		}
		function pingSuspendedRoot(root, wakeable, pingedLanes) {
			var pingCache = root.pingCache;
			null !== pingCache && pingCache.delete(wakeable);
			root.pingedLanes |= root.suspendedLanes & pingedLanes;
			root.warmLanes &= ~pingedLanes;
			workInProgressRoot === root && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (4 === workInProgressRootExitStatus || 3 === workInProgressRootExitStatus && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? 0 === (executionContext & 2) ? prepareFreshStack(root, 0) : workInProgressRootPingedLanes |= pingedLanes : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0));
			ensureRootIsScheduled(root);
		}
		function retryTimedOutBoundary(boundaryFiber, retryLane) {
			0 === retryLane && (retryLane = claimNextRetryLane());
			boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
			null !== boundaryFiber && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
		}
		function retryDehydratedSuspenseBoundary(boundaryFiber) {
			var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
			null !== suspenseState && (retryLane = suspenseState.retryLane);
			retryTimedOutBoundary(boundaryFiber, retryLane);
		}
		function resolveRetryWakeable(boundaryFiber, wakeable) {
			var retryLane = 0;
			switch (boundaryFiber.tag) {
				case 31:
				case 13:
					var retryCache = boundaryFiber.stateNode;
					var suspenseState = boundaryFiber.memoizedState;
					null !== suspenseState && (retryLane = suspenseState.retryLane);
					break;
				case 19:
					retryCache = boundaryFiber.stateNode;
					break;
				case 22:
					retryCache = boundaryFiber.stateNode._retryCache;
					break;
				default: throw Error(formatProdErrorMessage(314));
			}
			null !== retryCache && retryCache.delete(wakeable);
			retryTimedOutBoundary(boundaryFiber, retryLane);
		}
		function scheduleCallback$1(priorityLevel, callback) {
			return scheduleCallback$3(priorityLevel, callback);
		}
		var firstScheduledRoot = null;
		var lastScheduledRoot = null;
		var didScheduleMicrotask = !1;
		var mightHavePendingSyncWork = !1;
		var isFlushingWork = !1;
		var currentEventTransitionLane = 0;
		function ensureRootIsScheduled(root) {
			root !== lastScheduledRoot && null === root.next && (null === lastScheduledRoot ? firstScheduledRoot = lastScheduledRoot = root : lastScheduledRoot = lastScheduledRoot.next = root);
			mightHavePendingSyncWork = !0;
			didScheduleMicrotask || (didScheduleMicrotask = !0, scheduleImmediateRootScheduleTask());
		}
		function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
			if (!isFlushingWork && mightHavePendingSyncWork) {
				isFlushingWork = !0;
				do {
					var didPerformSomeWork = !1;
					for (var root$190 = firstScheduledRoot; null !== root$190;) {
						if (!onlyLegacy) if (0 !== syncTransitionLanes) {
							var pendingLanes = root$190.pendingLanes;
							if (0 === pendingLanes) var JSCompiler_inline_result = 0;
							else {
								var suspendedLanes = root$190.suspendedLanes, pingedLanes = root$190.pingedLanes;
								JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1;
								JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes);
								JSCompiler_inline_result = JSCompiler_inline_result & 0xc000095 ? JSCompiler_inline_result & 0xc000095 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
							}
							0 !== JSCompiler_inline_result && (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
						} else JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(root$190, root$190 === workInProgressRoot ? JSCompiler_inline_result : 0, null !== root$190.cancelPendingCommit || -1 !== root$190.timeoutHandle), 0 === (JSCompiler_inline_result & 3) || checkIfRootIsPrerendering(root$190, JSCompiler_inline_result) || (didPerformSomeWork = !0, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
						root$190 = root$190.next;
					}
				} while (didPerformSomeWork);
				isFlushingWork = !1;
			}
		}
		function processRootScheduleInImmediateTask() {
			processRootScheduleInMicrotask();
		}
		function processRootScheduleInMicrotask() {
			mightHavePendingSyncWork = didScheduleMicrotask = !1;
			var syncTransitionLanes = 0;
			0 !== currentEventTransitionLane && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
			for (var currentTime = now(), prev = null, root = firstScheduledRoot; null !== root;) {
				var next = root.next, nextLanes = scheduleTaskForRootDuringMicrotask(root, currentTime);
				if (0 === nextLanes) root.next = null, null === prev ? firstScheduledRoot = next : prev.next = next, null === next && (lastScheduledRoot = prev);
				else if (prev = root, 0 !== syncTransitionLanes || 0 !== (nextLanes & 3)) mightHavePendingSyncWork = !0;
				root = next;
			}
			0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus || flushSyncWorkAcrossRoots_impl(syncTransitionLanes, !1);
			0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
		}
		function scheduleTaskForRootDuringMicrotask(root, currentTime) {
			for (var suspendedLanes = root.suspendedLanes, pingedLanes = root.pingedLanes, expirationTimes = root.expirationTimes, lanes = root.pendingLanes & -62914561; 0 < lanes;) {
				var index$5 = 31 - clz32(lanes), lane = 1 << index$5, expirationTime = expirationTimes[index$5];
				if (-1 === expirationTime) {
					if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes)) expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
				} else expirationTime <= currentTime && (root.expiredLanes |= lane);
				lanes &= ~lane;
			}
			currentTime = workInProgressRoot;
			suspendedLanes = workInProgressRootRenderLanes;
			suspendedLanes = getNextLanes(root, root === currentTime ? suspendedLanes : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
			pingedLanes = root.callbackNode;
			if (0 === suspendedLanes || root === currentTime && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root.cancelPendingCommit) return null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes), root.callbackNode = null, root.callbackPriority = 0;
			if (0 === (suspendedLanes & 3) || checkIfRootIsPrerendering(root, suspendedLanes)) {
				currentTime = suspendedLanes & -suspendedLanes;
				if (currentTime === root.callbackPriority) return currentTime;
				null !== pingedLanes && cancelCallback$1(pingedLanes);
				switch (lanesToEventPriority(suspendedLanes)) {
					case 2:
					case 8:
						suspendedLanes = UserBlockingPriority;
						break;
					case 32:
						suspendedLanes = NormalPriority$1;
						break;
					case 268435456:
						suspendedLanes = IdlePriority;
						break;
					default: suspendedLanes = NormalPriority$1;
				}
				pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root);
				suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
				root.callbackPriority = currentTime;
				root.callbackNode = suspendedLanes;
				return currentTime;
			}
			null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
			root.callbackPriority = 2;
			root.callbackNode = null;
			return 2;
		}
		function performWorkOnRootViaSchedulerTask(root, didTimeout) {
			if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus) return root.callbackNode = null, root.callbackPriority = 0, null;
			var originalCallbackNode = root.callbackNode;
			if (flushPendingEffects() && root.callbackNode !== originalCallbackNode) return null;
			var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
			workInProgressRootRenderLanes$jscomp$0 = getNextLanes(root, root === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0, null !== root.cancelPendingCommit || -1 !== root.timeoutHandle);
			if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
			performWorkOnRoot(root, workInProgressRootRenderLanes$jscomp$0, didTimeout);
			scheduleTaskForRootDuringMicrotask(root, now());
			return null != root.callbackNode && root.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root) : null;
		}
		function performSyncWorkOnRoot(root, lanes) {
			if (flushPendingEffects()) return null;
			performWorkOnRoot(root, lanes, !0);
		}
		function scheduleImmediateRootScheduleTask() {
			scheduleMicrotask(function() {
				0 !== (executionContext & 6) ? scheduleCallback$3(ImmediatePriority, processRootScheduleInImmediateTask) : processRootScheduleInMicrotask();
			});
		}
		function requestTransitionLane() {
			if (0 === currentEventTransitionLane) {
				var actionScopeLane = currentEntangledLane;
				0 === actionScopeLane && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, 0 === (nextTransitionUpdateLane & 261888) && (nextTransitionUpdateLane = 256));
				currentEventTransitionLane = actionScopeLane;
			}
			return currentEventTransitionLane;
		}
		function coerceFormActionProp(actionProp) {
			return null == actionProp || "symbol" === typeof actionProp || "boolean" === typeof actionProp ? null : "function" === typeof actionProp ? actionProp : sanitizeURL(actionProp);
		}
		function extractEvents$1(dispatchQueue, domEventName, maybeTargetInst, nativeEvent, nativeEventTarget) {
			if ("submit" === domEventName && maybeTargetInst && maybeTargetInst.stateNode === nativeEventTarget) {
				var action = coerceFormActionProp((nativeEventTarget[internalPropsKey] || null).action), submitter = nativeEvent.submitter;
				submitter && (domEventName = (domEventName = submitter[internalPropsKey] || null) ? coerceFormActionProp(domEventName.formAction) : submitter.getAttribute("formAction"), null !== domEventName && (action = domEventName, submitter = null));
				var event = new SyntheticEvent("action", "action", null, nativeEvent, nativeEventTarget);
				dispatchQueue.push({
					event,
					listeners: [{
						instance: null,
						listener: function() {
							if (nativeEvent.defaultPrevented) {
								if (0 !== currentEventTransitionLane) {
									var formData = new FormData(nativeEventTarget, submitter);
									startHostTransition(maybeTargetInst, {
										pending: !0,
										data: formData,
										method: nativeEventTarget.method,
										action
									}, null, formData);
								}
							} else "function" === typeof action && (event.preventDefault(), formData = new FormData(nativeEventTarget, submitter), startHostTransition(maybeTargetInst, {
								pending: !0,
								data: formData,
								method: nativeEventTarget.method,
								action
							}, action, formData));
						},
						currentTarget: nativeEventTarget
					}]
				});
			}
		}
		for (var i$jscomp$inline_1667 = 0; i$jscomp$inline_1667 < simpleEventPluginEvents.length; i$jscomp$inline_1667++) {
			var eventName$jscomp$inline_1668 = simpleEventPluginEvents[i$jscomp$inline_1667];
			registerSimpleEvent(eventName$jscomp$inline_1668.toLowerCase(), "on" + (eventName$jscomp$inline_1668[0].toUpperCase() + eventName$jscomp$inline_1668.slice(1)));
		}
		registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
		registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
		registerSimpleEvent(ANIMATION_START, "onAnimationStart");
		registerSimpleEvent("dblclick", "onDoubleClick");
		registerSimpleEvent("focusin", "onFocus");
		registerSimpleEvent("focusout", "onBlur");
		registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
		registerSimpleEvent(TRANSITION_START, "onTransitionStart");
		registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
		registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
		registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
		registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
		registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
		registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
		registerTwoPhaseEvent("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
		registerTwoPhaseEvent("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
		registerTwoPhaseEvent("onBeforeInput", [
			"compositionend",
			"keypress",
			"textInput",
			"paste"
		]);
		registerTwoPhaseEvent("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
		registerTwoPhaseEvent("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
		registerTwoPhaseEvent("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
		var mediaEventTypes = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" ");
		var nonDelegatedEvents = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(mediaEventTypes));
		function processDispatchQueue(dispatchQueue, eventSystemFlags) {
			eventSystemFlags = 0 !== (eventSystemFlags & 4);
			for (var i = 0; i < dispatchQueue.length; i++) {
				var _dispatchQueue$i = dispatchQueue[i], event = _dispatchQueue$i.event;
				_dispatchQueue$i = _dispatchQueue$i.listeners;
				a: {
					var previousInstance = void 0;
					if (eventSystemFlags) for (var i$jscomp$0 = _dispatchQueue$i.length - 1; 0 <= i$jscomp$0; i$jscomp$0--) {
						var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget;
						_dispatchListeners$i = _dispatchListeners$i.listener;
						if (instance !== previousInstance && event.isPropagationStopped()) break a;
						previousInstance = _dispatchListeners$i;
						event.currentTarget = currentTarget;
						try {
							previousInstance(event);
						} catch (error) {
							reportGlobalError(error);
						}
						event.currentTarget = null;
						previousInstance = instance;
					}
					else for (i$jscomp$0 = 0; i$jscomp$0 < _dispatchQueue$i.length; i$jscomp$0++) {
						_dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
						instance = _dispatchListeners$i.instance;
						currentTarget = _dispatchListeners$i.currentTarget;
						_dispatchListeners$i = _dispatchListeners$i.listener;
						if (instance !== previousInstance && event.isPropagationStopped()) break a;
						previousInstance = _dispatchListeners$i;
						event.currentTarget = currentTarget;
						try {
							previousInstance(event);
						} catch (error) {
							reportGlobalError(error);
						}
						event.currentTarget = null;
						previousInstance = instance;
					}
				}
			}
		}
		function listenToNonDelegatedEvent(domEventName, targetElement) {
			var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
			void 0 === JSCompiler_inline_result && (JSCompiler_inline_result = targetElement[internalEventHandlersKey] = /* @__PURE__ */ new Set());
			var listenerSetKey = domEventName + "__bubble";
			JSCompiler_inline_result.has(listenerSetKey) || (addTrappedEventListener(targetElement, domEventName, 2, !1), JSCompiler_inline_result.add(listenerSetKey));
		}
		function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
			var eventSystemFlags = 0;
			isCapturePhaseListener && (eventSystemFlags |= 4);
			addTrappedEventListener(target, domEventName, eventSystemFlags, isCapturePhaseListener);
		}
		var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
		function listenToAllSupportedEvents(rootContainerElement) {
			if (!rootContainerElement[listeningMarker]) {
				rootContainerElement[listeningMarker] = !0;
				allNativeEvents.forEach(function(domEventName) {
					"selectionchange" !== domEventName && (nonDelegatedEvents.has(domEventName) || listenToNativeEvent(domEventName, !1, rootContainerElement), listenToNativeEvent(domEventName, !0, rootContainerElement));
				});
				var ownerDocument = 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
				null === ownerDocument || ownerDocument[listeningMarker] || (ownerDocument[listeningMarker] = !0, listenToNativeEvent("selectionchange", !1, ownerDocument));
			}
		}
		function addTrappedEventListener(targetContainer, domEventName, eventSystemFlags, isCapturePhaseListener) {
			switch (getEventPriority(domEventName)) {
				case 2:
					var listenerWrapper = dispatchDiscreteEvent;
					break;
				case 8:
					listenerWrapper = dispatchContinuousEvent;
					break;
				default: listenerWrapper = dispatchEvent;
			}
			eventSystemFlags = listenerWrapper.bind(null, domEventName, eventSystemFlags, targetContainer);
			listenerWrapper = void 0;
			!passiveBrowserEventsSupported || "touchstart" !== domEventName && "touchmove" !== domEventName && "wheel" !== domEventName || (listenerWrapper = !0);
			isCapturePhaseListener ? void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
				capture: !0,
				passive: listenerWrapper
			}) : targetContainer.addEventListener(domEventName, eventSystemFlags, !0) : void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, { passive: listenerWrapper }) : targetContainer.addEventListener(domEventName, eventSystemFlags, !1);
		}
		function dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, targetInst$jscomp$0, targetContainer) {
			var ancestorInst = targetInst$jscomp$0;
			if (0 === (eventSystemFlags & 1) && 0 === (eventSystemFlags & 2) && null !== targetInst$jscomp$0) a: for (;;) {
				if (null === targetInst$jscomp$0) return;
				var nodeTag = targetInst$jscomp$0.tag;
				if (3 === nodeTag || 4 === nodeTag) {
					var container = targetInst$jscomp$0.stateNode.containerInfo;
					if (container === targetContainer) break;
					if (4 === nodeTag) for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag;) {
						var grandTag = nodeTag.tag;
						if ((3 === grandTag || 4 === grandTag) && nodeTag.stateNode.containerInfo === targetContainer) return;
						nodeTag = nodeTag.return;
					}
					for (; null !== container;) {
						nodeTag = getClosestInstanceFromNode(container);
						if (null === nodeTag) return;
						grandTag = nodeTag.tag;
						if (5 === grandTag || 6 === grandTag || 26 === grandTag || 27 === grandTag) {
							targetInst$jscomp$0 = ancestorInst = nodeTag;
							continue a;
						}
						container = container.parentNode;
					}
				}
				targetInst$jscomp$0 = targetInst$jscomp$0.return;
			}
			batchedUpdates$1(function() {
				var targetInst = ancestorInst, nativeEventTarget = getEventTarget(nativeEvent), dispatchQueue = [];
				a: {
					var reactName = topLevelEventsToReactNames.get(domEventName);
					if (void 0 !== reactName) {
						var SyntheticEventCtor = SyntheticEvent, reactEventType = domEventName;
						switch (domEventName) {
							case "keypress": if (0 === getEventCharCode(nativeEvent)) break a;
							case "keydown":
							case "keyup":
								SyntheticEventCtor = SyntheticKeyboardEvent;
								break;
							case "focusin":
								reactEventType = "focus";
								SyntheticEventCtor = SyntheticFocusEvent;
								break;
							case "focusout":
								reactEventType = "blur";
								SyntheticEventCtor = SyntheticFocusEvent;
								break;
							case "beforeblur":
							case "afterblur":
								SyntheticEventCtor = SyntheticFocusEvent;
								break;
							case "click": if (2 === nativeEvent.button) break a;
							case "auxclick":
							case "dblclick":
							case "mousedown":
							case "mousemove":
							case "mouseup":
							case "mouseout":
							case "mouseover":
							case "contextmenu":
								SyntheticEventCtor = SyntheticMouseEvent;
								break;
							case "drag":
							case "dragend":
							case "dragenter":
							case "dragexit":
							case "dragleave":
							case "dragover":
							case "dragstart":
							case "drop":
								SyntheticEventCtor = SyntheticDragEvent;
								break;
							case "touchcancel":
							case "touchend":
							case "touchmove":
							case "touchstart":
								SyntheticEventCtor = SyntheticTouchEvent;
								break;
							case ANIMATION_END:
							case ANIMATION_ITERATION:
							case ANIMATION_START:
								SyntheticEventCtor = SyntheticAnimationEvent;
								break;
							case TRANSITION_END:
								SyntheticEventCtor = SyntheticTransitionEvent;
								break;
							case "scroll":
							case "scrollend":
								SyntheticEventCtor = SyntheticUIEvent;
								break;
							case "wheel":
								SyntheticEventCtor = SyntheticWheelEvent;
								break;
							case "copy":
							case "cut":
							case "paste":
								SyntheticEventCtor = SyntheticClipboardEvent;
								break;
							case "gotpointercapture":
							case "lostpointercapture":
							case "pointercancel":
							case "pointerdown":
							case "pointermove":
							case "pointerout":
							case "pointerover":
							case "pointerup":
								SyntheticEventCtor = SyntheticPointerEvent;
								break;
							case "submit":
								SyntheticEventCtor = SyntheticSubmitEvent;
								break;
							case "toggle":
							case "beforetoggle": SyntheticEventCtor = SyntheticToggleEvent;
						}
						var inCapturePhase = 0 !== (eventSystemFlags & 4), accumulateTargetOnly = !inCapturePhase && ("scroll" === domEventName || "scrollend" === domEventName), reactEventName = inCapturePhase ? null !== reactName ? reactName + "Capture" : null : reactName;
						inCapturePhase = [];
						for (var instance = targetInst, lastHostComponent; null !== instance;) {
							var _instance = instance;
							lastHostComponent = _instance.stateNode;
							_instance = _instance.tag;
							5 !== _instance && 26 !== _instance && 27 !== _instance || null === lastHostComponent || null === reactEventName || (_instance = getListener(instance, reactEventName), null != _instance && inCapturePhase.push(createDispatchListener(instance, _instance, lastHostComponent)));
							if (accumulateTargetOnly) break;
							instance = instance.return;
						}
						0 < inCapturePhase.length && (reactName = new SyntheticEventCtor(reactName, reactEventType, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
							event: reactName,
							listeners: inCapturePhase
						}));
					}
				}
				if (0 === (eventSystemFlags & 7)) {
					a: {
						SyntheticEventCtor = "mouseover" === domEventName || "pointerover" === domEventName;
						reactName = "mouseout" === domEventName || "pointerout" === domEventName;
						if (SyntheticEventCtor && nativeEvent !== currentReplayingEvent && (reactEventType = nativeEvent.relatedTarget || nativeEvent.fromElement) && (getClosestInstanceFromNode(reactEventType) || reactEventType[internalContainerInstanceKey])) break a;
						if (reactName || SyntheticEventCtor) {
							reactEventType = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget : (SyntheticEventCtor = nativeEventTarget.ownerDocument) ? SyntheticEventCtor.defaultView || SyntheticEventCtor.parentWindow : window;
							if (reactName) {
								if (SyntheticEventCtor = nativeEvent.relatedTarget || nativeEvent.toElement, reactName = targetInst, SyntheticEventCtor = SyntheticEventCtor ? getClosestInstanceFromNode(SyntheticEventCtor) : null, null !== SyntheticEventCtor && (accumulateTargetOnly = getNearestMountedFiber(SyntheticEventCtor), inCapturePhase = SyntheticEventCtor.tag, SyntheticEventCtor !== accumulateTargetOnly || 5 !== inCapturePhase && 27 !== inCapturePhase && 6 !== inCapturePhase)) SyntheticEventCtor = null;
							} else reactName = null, SyntheticEventCtor = targetInst;
							if (reactName !== SyntheticEventCtor) {
								inCapturePhase = SyntheticMouseEvent;
								_instance = "onMouseLeave";
								reactEventName = "onMouseEnter";
								instance = "mouse";
								if ("pointerout" === domEventName || "pointerover" === domEventName) inCapturePhase = SyntheticPointerEvent, _instance = "onPointerLeave", reactEventName = "onPointerEnter", instance = "pointer";
								accumulateTargetOnly = null == reactName ? reactEventType : getNodeFromInstance(reactName);
								lastHostComponent = null == SyntheticEventCtor ? reactEventType : getNodeFromInstance(SyntheticEventCtor);
								reactEventType = new inCapturePhase(_instance, instance + "leave", reactName, nativeEvent, nativeEventTarget);
								reactEventType.target = accumulateTargetOnly;
								reactEventType.relatedTarget = lastHostComponent;
								_instance = null;
								getClosestInstanceFromNode(nativeEventTarget) === targetInst && (inCapturePhase = new inCapturePhase(reactEventName, instance + "enter", SyntheticEventCtor, nativeEvent, nativeEventTarget), inCapturePhase.target = lastHostComponent, inCapturePhase.relatedTarget = accumulateTargetOnly, _instance = inCapturePhase);
								accumulateTargetOnly = _instance;
								inCapturePhase = reactName && SyntheticEventCtor ? getLowestCommonAncestor(reactName, SyntheticEventCtor, getParent) : null;
								null !== reactName && accumulateEnterLeaveListenersForEvent(dispatchQueue, reactEventType, reactName, inCapturePhase, !1);
								null !== SyntheticEventCtor && null !== accumulateTargetOnly && accumulateEnterLeaveListenersForEvent(dispatchQueue, accumulateTargetOnly, SyntheticEventCtor, inCapturePhase, !0);
							}
						}
					}
					a: {
						reactName = targetInst ? getNodeFromInstance(targetInst) : window;
						SyntheticEventCtor = reactName.nodeName && reactName.nodeName.toLowerCase();
						if ("select" === SyntheticEventCtor || "input" === SyntheticEventCtor && "file" === reactName.type) var getTargetInstFunc = getTargetInstForChangeEvent;
						else if (isTextInputElement(reactName)) if (isInputEventSupported) getTargetInstFunc = getTargetInstForInputOrChangeEvent;
						else {
							getTargetInstFunc = getTargetInstForInputEventPolyfill;
							var handleEventFunc = handleEventsForInputEventPolyfill;
						}
						else SyntheticEventCtor = reactName.nodeName, !SyntheticEventCtor || "input" !== SyntheticEventCtor.toLowerCase() || "checkbox" !== reactName.type && "radio" !== reactName.type ? targetInst && isCustomElement(targetInst.elementType) && (getTargetInstFunc = getTargetInstForChangeEvent) : getTargetInstFunc = getTargetInstForClickEvent;
						if (getTargetInstFunc && (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))) {
							createAndAccumulateChangeEvent(dispatchQueue, getTargetInstFunc, nativeEvent, nativeEventTarget);
							break a;
						}
						handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
					}
					handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
					switch (domEventName) {
						case "focusin":
							if (isTextInputElement(handleEventFunc) || "true" === handleEventFunc.contentEditable) activeElement = handleEventFunc, activeElementInst = targetInst, lastSelection = null;
							break;
						case "focusout":
							lastSelection = activeElementInst = activeElement = null;
							break;
						case "mousedown":
							mouseDown = !0;
							break;
						case "contextmenu":
						case "mouseup":
						case "dragend":
							mouseDown = !1;
							constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
							break;
						case "selectionchange": if (skipSelectionChangeEvent) break;
						case "keydown":
						case "keyup": constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
					}
					var fallbackData;
					if (canUseCompositionEvent) b: {
						switch (domEventName) {
							case "compositionstart":
								var eventType = "onCompositionStart";
								break b;
							case "compositionend":
								eventType = "onCompositionEnd";
								break b;
							case "compositionupdate":
								eventType = "onCompositionUpdate";
								break b;
						}
						eventType = void 0;
					}
					else isComposing ? isFallbackCompositionEnd(domEventName, nativeEvent) && (eventType = "onCompositionEnd") : "keydown" === domEventName && 229 === nativeEvent.keyCode && (eventType = "onCompositionStart");
					eventType && (useFallbackCompositionData && "ko" !== nativeEvent.locale && (isComposing || "onCompositionStart" !== eventType ? "onCompositionEnd" === eventType && isComposing && (fallbackData = getData()) : (root = nativeEventTarget, startText = "value" in root ? root.value : root.textContent, isComposing = !0)), handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType), 0 < handleEventFunc.length && (eventType = new SyntheticCompositionEvent(eventType, domEventName, null, nativeEvent, nativeEventTarget), dispatchQueue.push({
						event: eventType,
						listeners: handleEventFunc
					}), fallbackData ? eventType.data = fallbackData : (fallbackData = getDataFromCustomEvent(nativeEvent), null !== fallbackData && (eventType.data = fallbackData))));
					if (fallbackData = canUseTextInputEvent ? getNativeBeforeInputChars(domEventName, nativeEvent) : getFallbackBeforeInputChars(domEventName, nativeEvent)) eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput"), 0 < eventType.length && (handleEventFunc = new SyntheticCompositionEvent("onBeforeInput", "beforeinput", null, nativeEvent, nativeEventTarget), dispatchQueue.push({
						event: handleEventFunc,
						listeners: eventType
					}), handleEventFunc.data = fallbackData);
					extractEvents$1(dispatchQueue, domEventName, targetInst, nativeEvent, nativeEventTarget);
				}
				processDispatchQueue(dispatchQueue, eventSystemFlags);
			});
		}
		function createDispatchListener(instance, listener, currentTarget) {
			return {
				instance,
				listener,
				currentTarget
			};
		}
		function accumulateTwoPhaseListeners(targetFiber, reactName) {
			for (var captureName = reactName + "Capture", listeners = []; null !== targetFiber;) {
				var _instance2 = targetFiber, stateNode = _instance2.stateNode;
				_instance2 = _instance2.tag;
				5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2 || null === stateNode || (_instance2 = getListener(targetFiber, captureName), null != _instance2 && listeners.unshift(createDispatchListener(targetFiber, _instance2, stateNode)), _instance2 = getListener(targetFiber, reactName), null != _instance2 && listeners.push(createDispatchListener(targetFiber, _instance2, stateNode)));
				if (3 === targetFiber.tag) return listeners;
				targetFiber = targetFiber.return;
			}
			return [];
		}
		function getParent(inst) {
			if (null === inst) return null;
			do
				inst = inst.return;
			while (inst && 5 !== inst.tag && 27 !== inst.tag);
			return inst ? inst : null;
		}
		function accumulateEnterLeaveListenersForEvent(dispatchQueue, event, target, common, inCapturePhase) {
			for (var registrationName = event._reactName, listeners = []; null !== target && target !== common;) {
				var _instance3 = target, alternate = _instance3.alternate, stateNode = _instance3.stateNode;
				_instance3 = _instance3.tag;
				if (null !== alternate && alternate === common) break;
				5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3 || null === stateNode || (alternate = stateNode, inCapturePhase ? (stateNode = getListener(target, registrationName), null != stateNode && listeners.unshift(createDispatchListener(target, stateNode, alternate))) : inCapturePhase || (stateNode = getListener(target, registrationName), null != stateNode && listeners.push(createDispatchListener(target, stateNode, alternate))));
				target = target.return;
			}
			0 !== listeners.length && dispatchQueue.push({
				event,
				listeners
			});
		}
		var NORMALIZE_NEWLINES_REGEX = /\r\n?/g;
		var NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
		function normalizeMarkupForTextOrAttribute(markup) {
			return ("string" === typeof markup ? markup : "" + markup).replace(NORMALIZE_NEWLINES_REGEX, "\n").replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
		}
		function checkForUnmatchedText(serverText, clientText) {
			clientText = normalizeMarkupForTextOrAttribute(clientText);
			return normalizeMarkupForTextOrAttribute(serverText) === clientText ? !0 : !1;
		}
		function setProp(domElement, tag, key, value, props, prevValue) {
			switch (key) {
				case "children":
					if ("string" === typeof value) "body" === tag || "textarea" === tag && "" === value || setTextContent(domElement, value);
					else if ("number" === typeof value || "bigint" === typeof value) "body" !== tag && setTextContent(domElement, "" + value);
					else return;
					break;
				case "className":
					setValueForKnownAttribute(domElement, "class", value);
					break;
				case "tabIndex":
					setValueForKnownAttribute(domElement, "tabindex", value);
					break;
				case "dir":
				case "role":
				case "viewBox":
				case "width":
				case "height":
					setValueForKnownAttribute(domElement, key, value);
					break;
				case "style":
					setValueForStyles(domElement, value, prevValue);
					return;
				case "data": if ("object" !== tag) {
					setValueForKnownAttribute(domElement, "data", value);
					break;
				}
				case "src":
				case "href":
					if ("" === value && ("a" !== tag || "href" !== key)) {
						domElement.removeAttribute(key);
						break;
					}
					if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) {
						domElement.removeAttribute(key);
						break;
					}
					value = sanitizeURL(value);
					domElement.setAttribute(key, value);
					break;
				case "action":
				case "formAction":
					if ("function" === typeof value) {
						domElement.setAttribute(key, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
						break;
					} else "function" === typeof prevValue && ("formAction" === key ? ("input" !== tag && setProp(domElement, tag, "name", props.name, props, null), setProp(domElement, tag, "formEncType", props.formEncType, props, null), setProp(domElement, tag, "formMethod", props.formMethod, props, null), setProp(domElement, tag, "formTarget", props.formTarget, props, null)) : (setProp(domElement, tag, "encType", props.encType, props, null), setProp(domElement, tag, "method", props.method, props, null), setProp(domElement, tag, "target", props.target, props, null)));
					if (null == value || "symbol" === typeof value || "boolean" === typeof value) {
						domElement.removeAttribute(key);
						break;
					}
					value = sanitizeURL(value);
					domElement.setAttribute(key, value);
					break;
				case "onClick":
					null != value && (domElement.onclick = noop$1);
					return;
				case "onScroll":
					null != value && listenToNonDelegatedEvent("scroll", domElement);
					return;
				case "onScrollEnd":
					null != value && listenToNonDelegatedEvent("scrollend", domElement);
					return;
				case "dangerouslySetInnerHTML":
					if (null != value) {
						if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
						key = value.__html;
						if (null != key) {
							if (null != props.children) throw Error(formatProdErrorMessage(60));
							(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
						}
					}
					break;
				case "multiple":
					domElement.multiple = value && "function" !== typeof value && "symbol" !== typeof value;
					break;
				case "muted":
					domElement.muted = value && "function" !== typeof value && "symbol" !== typeof value;
					break;
				case "suppressContentEditableWarning":
				case "suppressHydrationWarning":
				case "defaultValue":
				case "defaultChecked":
				case "innerHTML":
				case "ref": break;
				case "autoFocus": break;
				case "xlinkHref":
					if (null == value || "function" === typeof value || "boolean" === typeof value || "symbol" === typeof value) {
						domElement.removeAttribute("xlink:href");
						break;
					}
					key = sanitizeURL(value);
					domElement.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", key);
					break;
				case "contentEditable":
				case "spellCheck":
				case "draggable":
				case "value":
				case "autoReverse":
				case "externalResourcesRequired":
				case "focusable":
				case "preserveAlpha":
					null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
					break;
				case "inert":
				case "allowFullScreen":
				case "async":
				case "autoPlay":
				case "controls":
				case "credentialless":
				case "default":
				case "defer":
				case "disabled":
				case "disablePictureInPicture":
				case "disableRemotePlayback":
				case "formNoValidate":
				case "hidden":
				case "loop":
				case "noModule":
				case "noValidate":
				case "open":
				case "playsInline":
				case "readOnly":
				case "required":
				case "reversed":
				case "scoped":
				case "seamless":
				case "itemScope":
					value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, "") : domElement.removeAttribute(key);
					break;
				case "capture":
				case "download":
					!0 === value ? domElement.setAttribute(key, "") : !1 !== value && null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
					break;
				case "cols":
				case "rows":
				case "size":
				case "span":
					null != value && "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
					break;
				case "rowSpan":
				case "start":
					null == value || "function" === typeof value || "symbol" === typeof value || isNaN(value) ? domElement.removeAttribute(key) : domElement.setAttribute(key, value);
					break;
				case "popover":
					listenToNonDelegatedEvent("beforetoggle", domElement);
					listenToNonDelegatedEvent("toggle", domElement);
					setValueForAttribute(domElement, "popover", value);
					break;
				case "xlinkActuate":
					setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:actuate", value);
					break;
				case "xlinkArcrole":
					setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:arcrole", value);
					break;
				case "xlinkRole":
					setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:role", value);
					break;
				case "xlinkShow":
					setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:show", value);
					break;
				case "xlinkTitle":
					setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:title", value);
					break;
				case "xlinkType":
					setValueForNamespacedAttribute(domElement, "http://www.w3.org/1999/xlink", "xlink:type", value);
					break;
				case "xmlBase":
					setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:base", value);
					break;
				case "xmlLang":
					setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:lang", value);
					break;
				case "xmlSpace":
					setValueForNamespacedAttribute(domElement, "http://www.w3.org/XML/1998/namespace", "xml:space", value);
					break;
				case "is":
					setValueForAttribute(domElement, "is", value);
					break;
				case "innerText":
				case "textContent": return;
				default: if (!(2 < key.length) || "o" !== key[0] && "O" !== key[0] || "n" !== key[1] && "N" !== key[1]) key = aliases.get(key) || key, setValueForAttribute(domElement, key, value);
				else return;
			}
			viewTransitionMutationContext = !0;
		}
		function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
			switch (key) {
				case "style":
					setValueForStyles(domElement, value, prevValue);
					return;
				case "dangerouslySetInnerHTML":
					if (null != value) {
						if ("object" !== typeof value || !("__html" in value)) throw Error(formatProdErrorMessage(61));
						key = value.__html;
						if (null != key) {
							if (null != props.children) throw Error(formatProdErrorMessage(60));
							(null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
						}
					}
					break;
				case "children":
					if ("string" === typeof value) setTextContent(domElement, value);
					else if ("number" === typeof value || "bigint" === typeof value) setTextContent(domElement, "" + value);
					else return;
					break;
				case "onScroll":
					null != value && listenToNonDelegatedEvent("scroll", domElement);
					return;
				case "onScrollEnd":
					null != value && listenToNonDelegatedEvent("scrollend", domElement);
					return;
				case "onClick":
					null != value && (domElement.onclick = noop$1);
					return;
				case "suppressContentEditableWarning":
				case "suppressHydrationWarning":
				case "innerHTML":
				case "ref": return;
				case "innerText":
				case "textContent": return;
				default:
					if (!registrationNameDependencies.hasOwnProperty(key)) a: {
						if ("o" === key[0] && "n" === key[1] && (props = key.endsWith("Capture"), prevValue = key.slice(2, props ? key.length - 7 : void 0), tag = domElement[internalPropsKey] || null, tag = null != tag ? tag[key] : null, "function" === typeof tag && domElement.removeEventListener(prevValue, tag, props), "function" === typeof value)) {
							"function" !== typeof tag && null !== tag && (key in domElement ? domElement[key] = null : domElement.hasAttribute(key) && domElement.removeAttribute(key));
							domElement.addEventListener(prevValue, value, props);
							break a;
						}
						viewTransitionMutationContext = !0;
						key in domElement ? domElement[key] = value : !0 === value ? domElement.setAttribute(key, "") : setValueForAttribute(domElement, key, value);
					}
					return;
			}
			viewTransitionMutationContext = !0;
		}
		function setInitialProperties(domElement, tag, props) {
			switch (tag) {
				case "div":
				case "span":
				case "svg":
				case "path":
				case "a":
				case "g":
				case "p":
				case "li": break;
				case "img":
					listenToNonDelegatedEvent("error", domElement);
					listenToNonDelegatedEvent("load", domElement);
					var hasSrc = !1, hasSrcSet = !1, propKey;
					for (propKey in props) if (props.hasOwnProperty(propKey)) {
						var propValue = props[propKey];
						if (null != propValue) switch (propKey) {
							case "src":
								hasSrc = !0;
								break;
							case "srcSet":
								hasSrcSet = !0;
								break;
							case "children":
							case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
							default: setProp(domElement, tag, propKey, propValue, props, null);
						}
					}
					hasSrcSet && setProp(domElement, tag, "srcSet", props.srcSet, props, null);
					hasSrc && setProp(domElement, tag, "src", props.src, props, null);
					return;
				case "input":
					listenToNonDelegatedEvent("invalid", domElement);
					var defaultValue = propKey = propValue = hasSrcSet = null, checked = null, defaultChecked = null;
					for (hasSrc in props) if (props.hasOwnProperty(hasSrc)) {
						var propValue$204 = props[hasSrc];
						if (null != propValue$204) switch (hasSrc) {
							case "name":
								hasSrcSet = propValue$204;
								break;
							case "type":
								propValue = propValue$204;
								break;
							case "checked":
								checked = propValue$204;
								break;
							case "defaultChecked":
								defaultChecked = propValue$204;
								break;
							case "value":
								propKey = propValue$204;
								break;
							case "defaultValue":
								defaultValue = propValue$204;
								break;
							case "children":
							case "dangerouslySetInnerHTML":
								if (null != propValue$204) throw Error(formatProdErrorMessage(137, tag));
								break;
							default: setProp(domElement, tag, hasSrc, propValue$204, props, null);
						}
					}
					initInput(domElement, propKey, defaultValue, checked, defaultChecked, propValue, hasSrcSet, !1);
					return;
				case "select":
					listenToNonDelegatedEvent("invalid", domElement);
					hasSrc = propValue = propKey = null;
					for (hasSrcSet in props) if (props.hasOwnProperty(hasSrcSet) && (defaultValue = props[hasSrcSet], null != defaultValue)) switch (hasSrcSet) {
						case "value":
							propKey = defaultValue;
							break;
						case "defaultValue":
							propValue = defaultValue;
							break;
						case "multiple": hasSrc = defaultValue;
						default: setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
					}
					tag = propKey;
					props = propValue;
					domElement.multiple = !!hasSrc;
					null != tag ? updateOptions(domElement, !!hasSrc, tag, !1) : null != props && updateOptions(domElement, !!hasSrc, props, !0);
					return;
				case "textarea":
					listenToNonDelegatedEvent("invalid", domElement);
					propKey = hasSrcSet = hasSrc = null;
					for (propValue in props) if (props.hasOwnProperty(propValue) && (defaultValue = props[propValue], null != defaultValue)) switch (propValue) {
						case "value":
							hasSrc = defaultValue;
							break;
						case "defaultValue":
							hasSrcSet = defaultValue;
							break;
						case "children":
							propKey = defaultValue;
							break;
						case "dangerouslySetInnerHTML":
							if (null != defaultValue) throw Error(formatProdErrorMessage(91));
							break;
						default: setProp(domElement, tag, propValue, defaultValue, props, null);
					}
					initTextarea(domElement, hasSrc, hasSrcSet, propKey);
					return;
				case "option":
					for (checked in props) if (props.hasOwnProperty(checked) && (hasSrc = props[checked], null != hasSrc)) switch (checked) {
						case "selected":
							domElement.selected = hasSrc && "function" !== typeof hasSrc && "symbol" !== typeof hasSrc;
							break;
						default: setProp(domElement, tag, checked, hasSrc, props, null);
					}
					return;
				case "dialog":
					listenToNonDelegatedEvent("beforetoggle", domElement);
					listenToNonDelegatedEvent("toggle", domElement);
					listenToNonDelegatedEvent("cancel", domElement);
					listenToNonDelegatedEvent("close", domElement);
					break;
				case "iframe":
				case "object":
					listenToNonDelegatedEvent("load", domElement);
					break;
				case "video":
				case "audio":
					for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++) listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
					break;
				case "image":
					listenToNonDelegatedEvent("error", domElement);
					listenToNonDelegatedEvent("load", domElement);
					break;
				case "details":
					listenToNonDelegatedEvent("toggle", domElement);
					break;
				case "embed":
				case "source":
				case "link": listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
				case "area":
				case "base":
				case "br":
				case "col":
				case "hr":
				case "keygen":
				case "meta":
				case "param":
				case "track":
				case "wbr":
				case "menuitem":
					for (defaultChecked in props) if (props.hasOwnProperty(defaultChecked) && (hasSrc = props[defaultChecked], null != hasSrc)) switch (defaultChecked) {
						case "children":
						case "dangerouslySetInnerHTML": throw Error(formatProdErrorMessage(137, tag));
						default: setProp(domElement, tag, defaultChecked, hasSrc, props, null);
					}
					return;
				default: if (isCustomElement(tag)) {
					for (propValue$204 in props) props.hasOwnProperty(propValue$204) && (hasSrc = props[propValue$204], void 0 !== hasSrc && setPropOnCustomElement(domElement, tag, propValue$204, hasSrc, props, void 0));
					return;
				}
			}
			for (defaultValue in props) props.hasOwnProperty(defaultValue) && (hasSrc = props[defaultValue], null != hasSrc && setProp(domElement, tag, defaultValue, hasSrc, props, null));
		}
		var emptyProps = {};
		function updateProperties(domElement, tag, lastProps, nextProps) {
			switch (tag) {
				case "div":
				case "span":
				case "svg":
				case "path":
				case "a":
				case "g":
				case "p":
				case "li": break;
				case "input":
					var name = null, type = null, value = null, defaultValue = null, lastDefaultValue = null, checked = null, defaultChecked = null;
					for (propKey in lastProps) {
						var lastProp = lastProps[propKey];
						if (lastProps.hasOwnProperty(propKey) && null != lastProp) switch (propKey) {
							case "checked": break;
							case "value": break;
							case "defaultValue": lastDefaultValue = lastProp;
							default: nextProps.hasOwnProperty(propKey) || setProp(domElement, tag, propKey, null, nextProps, lastProp);
						}
					}
					for (var propKey$221 in nextProps) {
						var propKey = nextProps[propKey$221];
						lastProp = lastProps[propKey$221];
						if (nextProps.hasOwnProperty(propKey$221) && (null != propKey || null != lastProp)) switch (propKey$221) {
							case "type":
								propKey !== lastProp && (viewTransitionMutationContext = !0);
								type = propKey;
								break;
							case "name":
								propKey !== lastProp && (viewTransitionMutationContext = !0);
								name = propKey;
								break;
							case "checked":
								propKey !== lastProp && (viewTransitionMutationContext = !0);
								checked = propKey;
								break;
							case "defaultChecked":
								propKey !== lastProp && (viewTransitionMutationContext = !0);
								defaultChecked = propKey;
								break;
							case "value":
								propKey !== lastProp && (viewTransitionMutationContext = !0);
								value = propKey;
								break;
							case "defaultValue":
								propKey !== lastProp && (viewTransitionMutationContext = !0);
								defaultValue = propKey;
								break;
							case "children":
							case "dangerouslySetInnerHTML":
								if (null != propKey) throw Error(formatProdErrorMessage(137, tag));
								break;
							default: propKey !== lastProp && setProp(domElement, tag, propKey$221, propKey, nextProps, lastProp);
						}
					}
					updateInput(domElement, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name);
					return;
				case "select":
					propKey = value = defaultValue = propKey$221 = null;
					for (type in lastProps) if (lastDefaultValue = lastProps[type], lastProps.hasOwnProperty(type) && null != lastDefaultValue) switch (type) {
						case "value": break;
						case "multiple": propKey = lastDefaultValue;
						default: nextProps.hasOwnProperty(type) || setProp(domElement, tag, type, null, nextProps, lastDefaultValue);
					}
					for (name in nextProps) if (type = nextProps[name], lastDefaultValue = lastProps[name], nextProps.hasOwnProperty(name) && (null != type || null != lastDefaultValue)) switch (name) {
						case "value":
							type !== lastDefaultValue && (viewTransitionMutationContext = !0);
							propKey$221 = type;
							break;
						case "defaultValue":
							type !== lastDefaultValue && (viewTransitionMutationContext = !0);
							defaultValue = type;
							break;
						case "multiple": type !== lastDefaultValue && (viewTransitionMutationContext = !0), value = type;
						default: type !== lastDefaultValue && setProp(domElement, tag, name, type, nextProps, lastDefaultValue);
					}
					tag = defaultValue;
					lastProps = value;
					nextProps = propKey;
					null != propKey$221 ? updateOptions(domElement, !!lastProps, propKey$221, !1) : !!nextProps !== !!lastProps && (null != tag ? updateOptions(domElement, !!lastProps, tag, !0) : updateOptions(domElement, !!lastProps, lastProps ? [] : "", !1));
					return;
				case "textarea":
					propKey = propKey$221 = null;
					for (defaultValue in lastProps) if (name = lastProps[defaultValue], lastProps.hasOwnProperty(defaultValue) && null != name && !nextProps.hasOwnProperty(defaultValue)) switch (defaultValue) {
						case "value": break;
						case "children": break;
						default: setProp(domElement, tag, defaultValue, null, nextProps, name);
					}
					for (value in nextProps) if (name = nextProps[value], type = lastProps[value], nextProps.hasOwnProperty(value) && (null != name || null != type)) switch (value) {
						case "value":
							name !== type && (viewTransitionMutationContext = !0);
							propKey$221 = name;
							break;
						case "defaultValue":
							name !== type && (viewTransitionMutationContext = !0);
							propKey = name;
							break;
						case "children": break;
						case "dangerouslySetInnerHTML":
							if (null != name) throw Error(formatProdErrorMessage(91));
							break;
						default: name !== type && setProp(domElement, tag, value, name, nextProps, type);
					}
					updateTextarea(domElement, propKey$221, propKey);
					return;
				case "option":
					for (var propKey$237 in lastProps) if (propKey$221 = lastProps[propKey$237], lastProps.hasOwnProperty(propKey$237) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$237)) switch (propKey$237) {
						case "selected":
							domElement.selected = !1;
							break;
						default: setProp(domElement, tag, propKey$237, null, nextProps, propKey$221);
					}
					for (lastDefaultValue in nextProps) if (propKey$221 = nextProps[lastDefaultValue], propKey = lastProps[lastDefaultValue], nextProps.hasOwnProperty(lastDefaultValue) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (lastDefaultValue) {
						case "selected":
							propKey$221 !== propKey && (viewTransitionMutationContext = !0);
							domElement.selected = propKey$221 && "function" !== typeof propKey$221 && "symbol" !== typeof propKey$221;
							break;
						default: setProp(domElement, tag, lastDefaultValue, propKey$221, nextProps, propKey);
					}
					return;
				case "img":
				case "link":
				case "area":
				case "base":
				case "br":
				case "col":
				case "embed":
				case "hr":
				case "keygen":
				case "meta":
				case "param":
				case "source":
				case "track":
				case "wbr":
				case "menuitem":
					for (var propKey$242 in lastProps) propKey$221 = lastProps[propKey$242], lastProps.hasOwnProperty(propKey$242) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$242) && setProp(domElement, tag, propKey$242, null, nextProps, propKey$221);
					for (checked in nextProps) if (propKey$221 = nextProps[checked], propKey = lastProps[checked], nextProps.hasOwnProperty(checked) && propKey$221 !== propKey && (null != propKey$221 || null != propKey)) switch (checked) {
						case "children":
						case "dangerouslySetInnerHTML":
							if (null != propKey$221) throw Error(formatProdErrorMessage(137, tag));
							break;
						default: setProp(domElement, tag, checked, propKey$221, nextProps, propKey);
					}
					return;
				default: if (isCustomElement(tag)) {
					for (var propKey$247 in lastProps) propKey$221 = lastProps[propKey$247], lastProps.hasOwnProperty(propKey$247) && void 0 !== propKey$221 && !nextProps.hasOwnProperty(propKey$247) && setPropOnCustomElement(domElement, tag, propKey$247, void 0, nextProps, propKey$221);
					for (defaultChecked in nextProps) propKey$221 = nextProps[defaultChecked], propKey = lastProps[defaultChecked], !nextProps.hasOwnProperty(defaultChecked) || propKey$221 === propKey || void 0 === propKey$221 && void 0 === propKey || setPropOnCustomElement(domElement, tag, defaultChecked, propKey$221, nextProps, propKey);
					return;
				}
			}
			for (var propKey$252 in lastProps) propKey$221 = lastProps[propKey$252], lastProps.hasOwnProperty(propKey$252) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$252) && setProp(domElement, tag, propKey$252, null, nextProps, propKey$221);
			for (lastProp in nextProps) propKey$221 = nextProps[lastProp], propKey = lastProps[lastProp], !nextProps.hasOwnProperty(lastProp) || propKey$221 === propKey || null == propKey$221 && null == propKey || setProp(domElement, tag, lastProp, propKey$221, nextProps, propKey);
		}
		function isLikelyStaticResource(initiatorType) {
			switch (initiatorType) {
				case "css":
				case "script":
				case "font":
				case "img":
				case "image":
				case "input":
				case "link": return !0;
				default: return !1;
			}
		}
		function estimateBandwidth() {
			if ("function" === typeof performance.getEntriesByType) {
				for (var count = 0, bits = 0, resourceEntries = performance.getEntriesByType("resource"), i = 0; i < resourceEntries.length; i++) {
					var entry = resourceEntries[i], transferSize = entry.transferSize, initiatorType = entry.initiatorType, duration = entry.duration;
					if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
						initiatorType = 0;
						duration = entry.responseEnd;
						for (i += 1; i < resourceEntries.length; i++) {
							var overlapEntry = resourceEntries[i], overlapStartTime = overlapEntry.startTime;
							if (overlapStartTime > duration) break;
							var overlapTransferSize = overlapEntry.transferSize, overlapInitiatorType = overlapEntry.initiatorType;
							overlapTransferSize && isLikelyStaticResource(overlapInitiatorType) && (overlapEntry = overlapEntry.responseEnd, initiatorType += overlapTransferSize * (overlapEntry < duration ? 1 : (duration - overlapStartTime) / (overlapEntry - overlapStartTime)));
						}
						--i;
						bits += 8 * (transferSize + initiatorType) / (entry.duration / 1e3);
						count++;
						if (10 < count) break;
					}
				}
				if (0 < count) return bits / count / 1e6;
			}
			return navigator.connection && (count = navigator.connection.downlink, "number" === typeof count) ? count : 5;
		}
		var eventsEnabled = null;
		var selectionInformation = null;
		function getOwnerDocumentFromRootContainer(rootContainerElement) {
			return 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
		}
		function getOwnHostContext(namespaceURI) {
			switch (namespaceURI) {
				case "http://www.w3.org/2000/svg": return 1;
				case "http://www.w3.org/1998/Math/MathML": return 2;
				default: return 0;
			}
		}
		function getChildHostContextProd(parentNamespace, type) {
			if (0 === parentNamespace) switch (type) {
				case "svg": return 1;
				case "math": return 2;
				default: return 0;
			}
			return 1 === parentNamespace && "foreignObject" === type ? 0 : parentNamespace;
		}
		function createHoistableInstance(type, props, rootContainerInstance, internalInstanceHandle) {
			rootContainerInstance = getOwnerDocumentFromRootContainer(rootContainerInstance).createElement(type);
			rootContainerInstance[internalInstanceKey] = internalInstanceHandle;
			rootContainerInstance[internalPropsKey] = props;
			setInitialProperties(rootContainerInstance, type, props);
			markNodeAsHoistable(rootContainerInstance);
			return rootContainerInstance;
		}
		function shouldSetTextContent(type, props) {
			return "textarea" === type || "noscript" === type || "string" === typeof props.children || "number" === typeof props.children || "bigint" === typeof props.children || "object" === typeof props.dangerouslySetInnerHTML && null !== props.dangerouslySetInnerHTML && null != props.dangerouslySetInnerHTML.__html;
		}
		var currentPopstateTransitionEvent = null;
		function shouldAttemptEagerTransition() {
			var event = window.event;
			if (event && "popstate" === event.type) {
				if (event === currentPopstateTransitionEvent) return !1;
				currentPopstateTransitionEvent = event;
				return !0;
			}
			currentPopstateTransitionEvent = null;
			return !1;
		}
		var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0;
		var cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0;
		var localPromise = "function" === typeof Promise ? Promise : void 0;
		var localRequestAnimationFrame = "function" === typeof requestAnimationFrame ? requestAnimationFrame : scheduleTimeout;
		var scheduleMicrotask = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof localPromise ? function(callback) {
			return localPromise.resolve(null).then(callback).catch(handleErrorInNextTick);
		} : scheduleTimeout;
		function handleErrorInNextTick(error) {
			setTimeout(function() {
				throw error;
			});
		}
		function isSingletonScope(type) {
			return "head" === type;
		}
		function clearHydrationBoundary(parentInstance, hydrationInstance) {
			var node = hydrationInstance, depth = 0;
			do {
				var nextNode = node.nextSibling;
				parentInstance.removeChild(node);
				if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node || "/&" === node) {
					if (0 === depth) {
						parentInstance.removeChild(nextNode);
						retryIfBlockedOn(hydrationInstance);
						return;
					}
					depth--;
				} else if ("$" === node || "$?" === node || "$~" === node || "$!" === node || "&" === node) depth++;
				else if ("html" === node) clearSingletonPreambleContribution(parentInstance.ownerDocument.documentElement);
				else if ("head" === node) {
					node = parentInstance.ownerDocument.head;
					clearSingletonPreambleContribution(node);
					for (var node$jscomp$0 = node.firstChild; node$jscomp$0;) {
						var nextNode$jscomp$0 = node$jscomp$0.nextSibling, nodeName = node$jscomp$0.nodeName;
						node$jscomp$0[internalHoistableMarker] || "SCRIPT" === nodeName || "STYLE" === nodeName || "LINK" === nodeName && "stylesheet" === node$jscomp$0.rel.toLowerCase() || node.removeChild(node$jscomp$0);
						node$jscomp$0 = nextNode$jscomp$0;
					}
				} else "body" === node && clearSingletonPreambleContribution(parentInstance.ownerDocument.body);
				node = nextNode;
			} while (node);
			retryIfBlockedOn(hydrationInstance);
		}
		function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
			var node = suspenseInstance;
			suspenseInstance = 0;
			do {
				var nextNode = node.nextSibling;
				1 === node.nodeType ? isHidden ? (node._stashedDisplay = node.style.display, node.style.display = "none") : (node.style.display = node._stashedDisplay || "", "" === node.getAttribute("style") && node.removeAttribute("style")) : 3 === node.nodeType && (isHidden ? (node._stashedText = node.nodeValue, node.nodeValue = "") : node.nodeValue = node._stashedText || "");
				if (nextNode && 8 === nextNode.nodeType) if (node = nextNode.data, "/$" === node) if (0 === suspenseInstance) break;
				else suspenseInstance--;
				else "$" !== node && "$?" !== node && "$~" !== node && "$!" !== node || suspenseInstance++;
				node = nextNode;
			} while (node);
		}
		function applyViewTransitionName(instance, name, className) {
			name = CSS.escape(name) !== name ? "r-" + btoa(name).replace(/=/g, "") : name;
			instance.style.viewTransitionName = name;
			null != className && (instance.style.viewTransitionClass = className);
			className = getComputedStyle(instance);
			if ("inline" === className.display) {
				name = instance.getClientRects();
				if (1 === name.length) var JSCompiler_inline_result = 1;
				else for (var i = JSCompiler_inline_result = 0; i < name.length; i++) {
					var rect = name[i];
					0 < rect.width && 0 < rect.height && JSCompiler_inline_result++;
				}
				1 === JSCompiler_inline_result && (instance = instance.style, instance.display = 1 === name.length ? "inline-block" : "block", instance.marginTop = "-" + className.paddingTop, instance.marginBottom = "-" + className.paddingBottom);
			}
		}
		function restoreViewTransitionName(instance, props) {
			instance = instance.style;
			props = props.style;
			var viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionName") ? props.viewTransitionName : props.hasOwnProperty("view-transition-name") ? props["view-transition-name"] : null : null;
			instance.viewTransitionName = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
			viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionClass") ? props.viewTransitionClass : props.hasOwnProperty("view-transition-class") ? props["view-transition-class"] : null : null;
			instance.viewTransitionClass = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
			"inline-block" === instance.display && (null == props ? instance.display = instance.margin = "" : (viewTransitionName = props.display, instance.display = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, viewTransitionName = props.margin, null != viewTransitionName ? instance.margin = viewTransitionName : (viewTransitionName = props.hasOwnProperty("marginTop") ? props.marginTop : props["margin-top"], instance.marginTop = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, props = props.hasOwnProperty("marginBottom") ? props.marginBottom : props["margin-bottom"], instance.marginBottom = null == props || "boolean" === typeof props ? "" : props)));
		}
		function createMeasurement(rect, computedStyle, element) {
			element = element.ownerDocument.defaultView;
			return {
				rect,
				abs: "absolute" === computedStyle.position || "fixed" === computedStyle.position,
				clip: "none" !== computedStyle.clipPath || "visible" !== computedStyle.overflow || "none" !== computedStyle.filter || "none" !== computedStyle.mask || "none" !== computedStyle.mask || "0px" !== computedStyle.borderRadius,
				view: 0 <= rect.bottom && 0 <= rect.right && rect.top <= element.innerHeight && rect.left <= element.innerWidth
			};
		}
		function measureInstance(instance) {
			return createMeasurement(instance.getBoundingClientRect(), getComputedStyle(instance), instance);
		}
		function measureClonedInstance(instance) {
			var measuredRect = instance.getBoundingClientRect();
			measuredRect = new DOMRect(measuredRect.x + 2e4, measuredRect.y + 2e4, measuredRect.width, measuredRect.height);
			var computedStyle = getComputedStyle(instance);
			return createMeasurement(measuredRect, computedStyle, instance);
		}
		function forceLayout(ownerDocument) {
			return ownerDocument.documentElement.clientHeight;
		}
		function waitForImageToLoad(resolve) {
			this.addEventListener("load", resolve);
			this.addEventListener("error", resolve);
		}
		function startViewTransition(suspendedState, rootContainer, transitionTypes, mutationCallback, layoutCallback, afterMutationCallback, spawnedWorkCallback, passiveCallback, errorCallback) {
			var ownerDocument = 9 === rootContainer.nodeType ? rootContainer : rootContainer.ownerDocument;
			try {
				var transition = ownerDocument.startViewTransition({
					update: function() {
						var ownerWindow = ownerDocument.defaultView, pendingNavigation = ownerWindow.navigation && ownerWindow.navigation.transition, previousFontLoadingStatus = ownerDocument.fonts.status;
						mutationCallback();
						var blockingPromises = [];
						"loaded" === previousFontLoadingStatus && (forceLayout(ownerDocument), "loading" === ownerDocument.fonts.status && blockingPromises.push(ownerDocument.fonts.ready));
						previousFontLoadingStatus = blockingPromises.length;
						if (null !== suspendedState) for (var suspenseyImages = suspendedState.suspenseyImages, imgBytes = 0, i = 0; i < suspenseyImages.length; i++) {
							var suspenseyImage = suspenseyImages[i];
							if (!suspenseyImage.complete) {
								var rect = suspenseyImage.getBoundingClientRect();
								if (0 < rect.bottom && 0 < rect.right && rect.top < ownerWindow.innerHeight && rect.left < ownerWindow.innerWidth) {
									imgBytes += estimateImageBytes(suspenseyImage);
									if (imgBytes > estimatedBytesWithinLimit) {
										blockingPromises.length = previousFontLoadingStatus;
										break;
									}
									suspenseyImage = new Promise(waitForImageToLoad.bind(suspenseyImage));
									blockingPromises.push(suspenseyImage);
								}
							}
						}
						if (0 < blockingPromises.length) return ownerWindow = Promise.race([Promise.all(blockingPromises), new Promise(function(resolve) {
							return setTimeout(resolve, 500);
						})]).then(layoutCallback, layoutCallback), (pendingNavigation ? Promise.allSettled([pendingNavigation.finished, ownerWindow]) : ownerWindow).then(afterMutationCallback, afterMutationCallback);
						layoutCallback();
						if (pendingNavigation) return pendingNavigation.finished.then(afterMutationCallback, afterMutationCallback);
						afterMutationCallback();
					},
					types: transitionTypes
				});
				ownerDocument.__reactViewTransition = transition;
				var viewTransitionAnimations = [];
				transition.ready.then(function() {
					for (var animations = ownerDocument.documentElement.getAnimations({ subtree: !0 }), i = 0; i < animations.length; i++) {
						var animation = animations[i], effect = animation.effect, pseudoElement = effect.pseudoElement;
						if (null != pseudoElement && pseudoElement.startsWith("::view-transition")) {
							viewTransitionAnimations.push(animation);
							animation = effect.getKeyframes();
							for (var height = pseudoElement = void 0, unchangedDimensions = !0, j = 0; j < animation.length; j++) {
								var keyframe = animation[j], w = keyframe.width;
								if (void 0 === pseudoElement) pseudoElement = w;
								else if (pseudoElement !== w) {
									unchangedDimensions = !1;
									break;
								}
								w = keyframe.height;
								if (void 0 === height) height = w;
								else if (height !== w) {
									unchangedDimensions = !1;
									break;
								}
								delete keyframe.width;
								delete keyframe.height;
								"none" === keyframe.transform && delete keyframe.transform;
							}
							unchangedDimensions && void 0 !== pseudoElement && void 0 !== height && (effect.setKeyframes(animation), unchangedDimensions = getComputedStyle(effect.target, effect.pseudoElement), unchangedDimensions.width !== pseudoElement || unchangedDimensions.height !== height) && (unchangedDimensions = animation[0], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, unchangedDimensions = animation[animation.length - 1], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, effect.setKeyframes(animation));
						}
					}
					spawnedWorkCallback();
				}, function(error) {
					ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
					try {
						if ("object" === typeof error && null !== error) switch (error.name) {
							case "InvalidStateError": if ("View transition was skipped because document visibility state is hidden." === error.message || "Skipping view transition because document visibility state has become hidden." === error.message || "Skipping view transition because viewport size changed." === error.message || "Transition was aborted because of invalid state" === error.message) error = null;
						}
						null !== error && errorCallback(error);
					} finally {
						mutationCallback(), layoutCallback(), spawnedWorkCallback();
					}
				});
				transition.finished.finally(function() {
					for (var i = 0; i < viewTransitionAnimations.length; i++) viewTransitionAnimations[i].cancel();
					ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
					passiveCallback();
				});
				return transition;
			} catch (x) {
				return mutationCallback(), layoutCallback(), spawnedWorkCallback(), null;
			}
		}
		function ViewTransitionPseudoElement(pseudo, name) {
			this._scope = document.documentElement;
			this._selector = "::view-transition-" + pseudo + "(" + name + ")";
		}
		ViewTransitionPseudoElement.prototype.animate = function(keyframes, options) {
			options = "number" === typeof options ? { duration: options } : assign({}, options);
			options.pseudoElement = this._selector;
			return this._scope.animate(keyframes, options);
		};
		ViewTransitionPseudoElement.prototype.getAnimations = function() {
			for (var scope = this._scope, selector = this._selector, animations = scope.getAnimations({ subtree: !0 }), result = [], i = 0; i < animations.length; i++) {
				var effect = animations[i].effect;
				null !== effect && effect.target === scope && effect.pseudoElement === selector && result.push(animations[i]);
			}
			return result;
		};
		ViewTransitionPseudoElement.prototype.getComputedStyle = function() {
			return getComputedStyle(this._scope, this._selector);
		};
		function createViewTransitionInstance(name) {
			return {
				name,
				group: new ViewTransitionPseudoElement("group", name),
				imagePair: new ViewTransitionPseudoElement("image-pair", name),
				old: new ViewTransitionPseudoElement("old", name),
				new: new ViewTransitionPseudoElement("new", name)
			};
		}
		function FragmentInstance(fragmentFiber) {
			this._fragmentFiber = fragmentFiber;
			this._observers = this._eventListeners = null;
		}
		FragmentInstance.prototype.addEventListener = function(type, listener, optionsOrUseCapture) {
			var signal = null, cleanup = null;
			if (null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && (signal = optionsOrUseCapture.signal || null, null !== signal && signal.aborted)) return;
			null === this._eventListeners && (this._eventListeners = []);
			var listeners = this._eventListeners;
			if (-1 === indexOfEventListener(listeners, type, listener, optionsOrUseCapture)) {
				var fragmentInstance = this, attachedListener = listener;
				null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && !0 === optionsOrUseCapture.once && (attachedListener = function(event) {
					fragmentInstance.removeEventListener(type, listener, optionsOrUseCapture);
					"function" === typeof listener ? listener.call(this, event) : listener.handleEvent(event);
				});
				null !== signal && (cleanup = fragmentInstance.removeEventListener.bind(fragmentInstance, type, listener, optionsOrUseCapture), signal.addEventListener("abort", cleanup, { once: !0 }), cleanup = signal.removeEventListener.bind(signal, "abort", cleanup));
				signal = getAttachOptions(optionsOrUseCapture);
				listeners.push({
					type,
					listener,
					optionsOrUseCapture,
					attachedListener,
					cleanup
				});
				traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, addEventListenerToChild, type, attachedListener, signal);
			}
			this._eventListeners = listeners;
		};
		function addEventListenerToChild(child, type, listener, optionsOrUseCapture) {
			getInstanceFromHostFiber(child).addEventListener(type, listener, optionsOrUseCapture);
			return !1;
		}
		FragmentInstance.prototype.removeEventListener = function(type, listener, optionsOrUseCapture) {
			var listeners = this._eventListeners;
			if (null !== listeners && (listener = indexOfEventListener(listeners, type, listener, optionsOrUseCapture), -1 !== listener)) {
				var _listeners$index = listeners[listener];
				optionsOrUseCapture = _listeners$index.attachedListener;
				var cleanup = _listeners$index.cleanup;
				_listeners$index = getAttachOptions(_listeners$index.optionsOrUseCapture);
				traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, removeEventListenerFromChild, type, optionsOrUseCapture, _listeners$index);
				listeners.splice(listener, 1);
				null !== cleanup && cleanup();
			}
		};
		function removeEventListenerFromChild(child, type, listener, optionsOrUseCapture) {
			getInstanceFromHostFiber(child).removeEventListener(type, listener, optionsOrUseCapture);
			return !1;
		}
		function getAttachOptions(opts) {
			return null != opts && "boolean" !== typeof opts && (!0 === opts.once || opts.signal instanceof AbortSignal) ? {
				capture: opts.capture,
				passive: opts.passive
			} : opts;
		}
		function normalizeListenerOptions(opts) {
			return null == opts ? "c=0" : "boolean" === typeof opts ? "c=" + (opts ? "1" : "0") : "c=" + (opts.capture ? "1" : "0");
		}
		function indexOfEventListener(eventListeners, type, listener, optionsOrUseCapture) {
			if (0 === eventListeners.length) return -1;
			optionsOrUseCapture = normalizeListenerOptions(optionsOrUseCapture);
			for (var i = 0; i < eventListeners.length; i++) {
				var item = eventListeners[i];
				if (item.type === type && item.listener === listener && normalizeListenerOptions(item.optionsOrUseCapture) === optionsOrUseCapture) return i;
			}
			return -1;
		}
		FragmentInstance.prototype.dispatchEvent = function(event) {
			var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
			if (null === parentHostFiber) return !0;
			parentHostFiber = getInstanceFromHostFiber(parentHostFiber);
			var eventListeners = this._eventListeners;
			if (null !== eventListeners && 0 < eventListeners.length || !event.bubbles) {
				var temp = 9 === parentHostFiber.nodeType ? parentHostFiber.createComment("") : document.createTextNode("");
				if (eventListeners) for (var i = 0; i < eventListeners.length; i++) {
					var _eventListeners$i = eventListeners[i];
					temp.addEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
				}
				parentHostFiber.appendChild(temp);
				event = temp.dispatchEvent(event);
				if (eventListeners) for (i = 0; i < eventListeners.length; i++) _eventListeners$i = eventListeners[i], temp.removeEventListener(_eventListeners$i.type, _eventListeners$i.attachedListener, getAttachOptions(_eventListeners$i.optionsOrUseCapture));
				parentHostFiber.removeChild(temp);
				return event;
			}
			return parentHostFiber.dispatchEvent(event);
		};
		FragmentInstance.prototype.focus = function(focusOptions) {
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, setFocusOnFiberIfFocusable, focusOptions, void 0, void 0);
		};
		function setFocusOnFiberIfFocusable(fiber, focusOptions) {
			if (6 === fiber.tag) return !1;
			fiber = getInstanceFromHostFiber(fiber);
			return setFocusIfFocusable(fiber, focusOptions);
		}
		FragmentInstance.prototype.focusLast = function(focusOptions) {
			var children = [];
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !0, collectChildren, children, void 0, void 0);
			for (var i = children.length - 1; 0 <= i && !setFocusOnFiberIfFocusable(children[i], focusOptions); i--);
		};
		function collectChildren(child, collection) {
			collection.push(child);
			return !1;
		}
		FragmentInstance.prototype.blur = function() {
			var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
			null !== parentHostFiber && (parentHostFiber = getInstanceFromHostFiber(parentHostFiber), parentHostFiber = getOwnerDocumentFromRootContainer(parentHostFiber).activeElement, null !== parentHostFiber && traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, blurActiveElementWithinFragment, parentHostFiber, void 0, void 0));
		};
		function blurActiveElementWithinFragment(child, activeElement) {
			if (6 === child.tag) return !1;
			child = getInstanceFromHostFiber(child);
			return child === activeElement || child.contains(activeElement) ? (activeElement.blur(), !0) : !1;
		}
		FragmentInstance.prototype.observeUsing = function(observer) {
			null === this._observers && (this._observers = /* @__PURE__ */ new Set());
			this._observers.add(observer);
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, observeChild, observer, void 0, void 0);
		};
		function observeChild(child, observer) {
			if (6 === child.tag) return !1;
			child = getInstanceFromHostFiber(child);
			observer.observe(child);
			return !1;
		}
		FragmentInstance.prototype.unobserveUsing = function(observer) {
			var observers = this._observers;
			if (null !== observers && observers.has(observer)) {
				observers.delete(observer);
				traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, unobserveChild, observer, void 0, void 0);
				for (var i = observers = 0; i < pendingIntersectionUnobserves.length; i++) {
					var pending = pendingIntersectionUnobserves[i];
					pending.fragmentInstance === this && pending.observer === observer ? observer.unobserve(pending.instance) : pendingIntersectionUnobserves[observers++] = pending;
				}
				pendingIntersectionUnobserves.length = observers;
			}
		};
		function unobserveChild(child, observer) {
			if (6 === child.tag) return !1;
			child = getInstanceFromHostFiber(child);
			observer.unobserve(child);
			return !1;
		}
		var pendingIntersectionUnobserves = [];
		var intersectionUnobserveScheduled = !1;
		function schedulePendingIntersectionUnobserve(fragmentInstance, observer, instance) {
			pendingIntersectionUnobserves.push({
				fragmentInstance,
				observer,
				instance
			});
			intersectionUnobserveScheduled || (intersectionUnobserveScheduled = !0, requestPostPaintCallback(function() {
				intersectionUnobserveScheduled = !1;
				var pending = pendingIntersectionUnobserves;
				pendingIntersectionUnobserves = [];
				for (var i = 0; i < pending.length; i++) {
					var item = pending[i];
					item.observer.unobserve(item.instance);
				}
			}));
		}
		FragmentInstance.prototype.getClientRects = function() {
			var rects = [];
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectClientRects, rects, void 0, void 0);
			return rects;
		};
		function collectClientRects(child, rects) {
			if (6 === child.tag) {
				child = child.stateNode;
				var range = child.ownerDocument.createRange();
				range.selectNodeContents(child);
				rects.push.apply(rects, range.getClientRects());
			} else child = getInstanceFromHostFiber(child), rects.push.apply(rects, child.getClientRects());
			return !1;
		}
		FragmentInstance.prototype.getRootNode = function(getRootNodeOptions) {
			var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
			return null === parentHostFiber ? this : getInstanceFromHostFiber(parentHostFiber).getRootNode(getRootNodeOptions);
		};
		FragmentInstance.prototype.compareDocumentPosition = function(otherNode) {
			var parentHostFiber = getFragmentParentInstanceOrContainerFiber(this._fragmentFiber);
			if (null === parentHostFiber) return Node.DOCUMENT_POSITION_DISCONNECTED;
			var children = [];
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
			var parentHostInstance = getInstanceFromHostFiber(parentHostFiber);
			if (0 === children.length) {
				children = parentHostInstance;
				if (fiberIsPortaledIntoHost(this._fragmentFiber)) {
					a: {
						for (parentHostFiber = this._fragmentFiber.return; null !== parentHostFiber;) {
							if (4 === parentHostFiber.tag) {
								parentHostFiber = parentHostFiber.stateNode.containerInfo;
								break a;
							}
							if (3 === parentHostFiber.tag || 5 === parentHostFiber.tag || 27 === parentHostFiber.tag) break;
							parentHostFiber = parentHostFiber.return;
						}
						parentHostFiber = null;
					}
					null != parentHostFiber && (children = parentHostFiber);
				}
				parentHostFiber = this._fragmentFiber;
				var result = parentHostInstance = children.compareDocumentPosition(otherNode);
				children === otherNode ? result = Node.DOCUMENT_POSITION_CONTAINS : parentHostInstance & Node.DOCUMENT_POSITION_CONTAINED_BY && (children = getFragmentInstanceOrTextInstanceSiblings(parentHostFiber)[1], null === children ? result = Node.DOCUMENT_POSITION_PRECEDING : (otherNode = getInstanceFromHostFiber(children).compareDocumentPosition(otherNode), result = 0 === otherNode || otherNode & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING));
				return result |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
			}
			parentHostFiber = getInstanceFromHostFiber(children[0]);
			result = getInstanceFromHostFiber(children[children.length - 1]);
			var parentHostInstanceFromDOM = fiberIsPortaledIntoHost(this._fragmentFiber) ? parentHostFiber.parentElement : parentHostInstance;
			if (null == parentHostInstanceFromDOM) return Node.DOCUMENT_POSITION_DISCONNECTED;
			parentHostInstance = parentHostInstanceFromDOM.compareDocumentPosition(parentHostFiber) & Node.DOCUMENT_POSITION_CONTAINED_BY;
			parentHostInstanceFromDOM = parentHostInstanceFromDOM.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_CONTAINED_BY;
			var firstResult = parentHostFiber.compareDocumentPosition(otherNode), lastResult = result.compareDocumentPosition(otherNode), otherNodeIsWithinFirstOrLastChild = firstResult & Node.DOCUMENT_POSITION_CONTAINED_BY || lastResult & Node.DOCUMENT_POSITION_CONTAINED_BY;
			lastResult = parentHostInstance && parentHostInstanceFromDOM && firstResult & Node.DOCUMENT_POSITION_FOLLOWING && lastResult & Node.DOCUMENT_POSITION_PRECEDING;
			parentHostFiber = parentHostInstance && parentHostFiber === otherNode || parentHostInstanceFromDOM && result === otherNode || otherNodeIsWithinFirstOrLastChild || lastResult ? Node.DOCUMENT_POSITION_CONTAINED_BY : !parentHostInstance && parentHostFiber === otherNode || !parentHostInstanceFromDOM && result === otherNode ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : firstResult;
			return parentHostFiber & Node.DOCUMENT_POSITION_DISCONNECTED || parentHostFiber & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || validateDocumentPositionWithFiberTree(parentHostFiber, this._fragmentFiber, children[0], children[children.length - 1], otherNode) ? parentHostFiber : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		};
		function validateDocumentPositionWithFiberTree(documentPosition, fragmentFiber, precedingBoundaryFiber, followingBoundaryFiber, otherNode) {
			var otherFiber = getClosestInstanceFromNode(otherNode);
			if (documentPosition & Node.DOCUMENT_POSITION_CONTAINED_BY) {
				if (precedingBoundaryFiber = !!otherFiber) a: {
					for (; null !== otherFiber;) {
						if (7 === otherFiber.tag && (otherFiber === fragmentFiber || otherFiber.alternate === fragmentFiber)) {
							precedingBoundaryFiber = !0;
							break a;
						}
						otherFiber = otherFiber.return;
					}
					precedingBoundaryFiber = !1;
				}
				return precedingBoundaryFiber;
			}
			if (documentPosition & Node.DOCUMENT_POSITION_CONTAINS) {
				if (null === otherFiber) return otherFiber = otherNode.ownerDocument, otherNode === otherFiber || otherNode === otherFiber.documentElement || otherNode === otherFiber.body;
				a: {
					otherFiber = fragmentFiber;
					for (fragmentFiber = getFragmentParentInstanceOrContainerFiber(fragmentFiber); null !== otherFiber;) {
						if (!(5 !== otherFiber.tag && 3 !== otherFiber.tag && 27 !== otherFiber.tag || otherFiber !== fragmentFiber && otherFiber.alternate !== fragmentFiber)) {
							otherFiber = !0;
							break a;
						}
						otherFiber = otherFiber.return;
					}
					otherFiber = !1;
				}
				return otherFiber;
			}
			return documentPosition & Node.DOCUMENT_POSITION_PRECEDING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === precedingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(precedingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberPrecedingCheck, otherFiber, precedingBoundaryFiber), otherFiber = searchTarget, searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : documentPosition & Node.DOCUMENT_POSITION_FOLLOWING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === followingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(followingBoundaryFiber, otherFiber, getParentForFragmentAncestors), null === fragmentFiber ? fragmentFiber = !1 : (traverseVisibleInstancesAndTextInstances(fragmentFiber, !0, isFiberFollowingCheck, otherFiber, followingBoundaryFiber), otherFiber = searchTarget, searchBoundary = searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : !1;
		}
		function scrollTextNodeIntoView(textNode, resolvedAlignToTop) {
			var range = textNode.ownerDocument.createRange();
			range.selectNodeContents(textNode);
			textNode = range.getBoundingClientRect();
			window.scrollTo(window.scrollX + textNode.left, resolvedAlignToTop ? window.scrollY + textNode.top : window.scrollY + textNode.bottom - window.innerHeight);
		}
		FragmentInstance.prototype.scrollIntoView = function(alignToTop) {
			if ("object" === typeof alignToTop) throw Error(formatProdErrorMessage(566));
			var children = [];
			traverseVisibleInstancesAndTextInstances(this._fragmentFiber.child, !1, collectChildren, children, void 0, void 0);
			var resolvedAlignToTop = !1 !== alignToTop;
			if (0 === children.length) {
				var hostSiblings = getFragmentInstanceOrTextInstanceSiblings(this._fragmentFiber);
				hostSiblings = resolvedAlignToTop ? hostSiblings[1] || hostSiblings[0] || getFragmentParentInstanceOrContainerFiber(this._fragmentFiber) : hostSiblings[0] || hostSiblings[1];
				if (null === hostSiblings) return;
				if (6 === hostSiblings.tag) {
					alignToTop = getInstanceFromHostFiber(hostSiblings);
					scrollTextNodeIntoView(alignToTop, resolvedAlignToTop);
					return;
				}
				hostSiblings = getInstanceFromHostFiber(hostSiblings);
				if (9 !== hostSiblings.nodeType) {
					if (11 === hostSiblings.nodeType) {
						resolvedAlignToTop = "host" in hostSiblings ? hostSiblings.host : null;
						null !== resolvedAlignToTop && resolvedAlignToTop.scrollIntoView(alignToTop);
						return;
					}
					hostSiblings.scrollIntoView(alignToTop);
				}
			}
			for (hostSiblings = resolvedAlignToTop ? children.length - 1 : 0; hostSiblings !== (resolvedAlignToTop ? -1 : children.length);) {
				var child = children[hostSiblings];
				6 === child.tag ? (child = getInstanceFromHostFiber(child), scrollTextNodeIntoView(child, resolvedAlignToTop)) : getInstanceFromHostFiber(child).scrollIntoView(alignToTop);
				hostSiblings += resolvedAlignToTop ? -1 : 1;
			}
		};
		function addFragmentHandleToFiber(child, fragmentInstance) {
			child = getInstanceFromHostFiber(child);
			addFragmentHandleToInstance(child, fragmentInstance);
			return !1;
		}
		function addFragmentHandleToInstance(instance, fragmentInstance) {
			instance.reactFragments ??= /* @__PURE__ */ new Set();
			instance.reactFragments.add(fragmentInstance);
		}
		function commitNewChildToFragmentInstance(childInstance, fragmentInstance) {
			var eventListeners = fragmentInstance._eventListeners;
			if (null !== eventListeners) for (var i$jscomp$0 = 0; i$jscomp$0 < eventListeners.length; i$jscomp$0++) {
				var _eventListeners$i3 = eventListeners[i$jscomp$0];
				childInstance.addEventListener(_eventListeners$i3.type, _eventListeners$i3.attachedListener, getAttachOptions(_eventListeners$i3.optionsOrUseCapture));
			}
			3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
				for (var writeIdx = 0, i = 0; i < pendingIntersectionUnobserves.length; i++) {
					var pending = pendingIntersectionUnobserves[i];
					if (pending.fragmentInstance !== fragmentInstance || pending.observer !== observer || pending.instance !== childInstance) pendingIntersectionUnobserves[writeIdx++] = pending;
				}
				pendingIntersectionUnobserves.length = writeIdx;
				observer.observe(childInstance);
			}), addFragmentHandleToInstance(childInstance, fragmentInstance));
		}
		function deleteChildFromFragmentInstance(childInstance, fragmentInstance) {
			var eventListeners = fragmentInstance._eventListeners;
			if (null !== eventListeners) for (var i = 0; i < eventListeners.length; i++) {
				var _eventListeners$i4 = eventListeners[i];
				childInstance.removeEventListener(_eventListeners$i4.type, _eventListeners$i4.attachedListener, getAttachOptions(_eventListeners$i4.optionsOrUseCapture));
			}
			3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
				"string" === typeof observer.rootMargin ? schedulePendingIntersectionUnobserve(fragmentInstance, observer, childInstance) : observer.unobserve(childInstance);
			}), null != childInstance.reactFragments && childInstance.reactFragments.delete(fragmentInstance));
		}
		function clearContainerSparingly(container) {
			var nextNode = container.firstChild;
			nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
			for (; nextNode;) {
				var node = nextNode;
				nextNode = nextNode.nextSibling;
				switch (node.nodeName) {
					case "HTML":
					case "HEAD":
					case "BODY":
						clearContainerSparingly(node);
						detachDeletedInstance(node);
						continue;
					case "SCRIPT":
					case "STYLE": continue;
					case "LINK": if ("stylesheet" === node.rel.toLowerCase()) continue;
				}
				container.removeChild(node);
			}
		}
		function canHydrateInstance(instance, type, props, inRootOrSingleton) {
			for (; 1 === instance.nodeType;) {
				var anyProps = props;
				if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
					if (!inRootOrSingleton && ("INPUT" !== instance.nodeName || "hidden" !== instance.type)) break;
				} else if (!inRootOrSingleton) if ("input" === type && "hidden" === instance.type) {
					var name = null == anyProps.name ? null : "" + anyProps.name;
					if ("hidden" === anyProps.type && instance.getAttribute("name") === name) return instance;
				} else return instance;
				else if (!instance[internalHoistableMarker]) switch (type) {
					case "meta":
						if (!instance.hasAttribute("itemprop")) break;
						return instance;
					case "link":
						name = instance.getAttribute("rel");
						if ("stylesheet" === name && instance.hasAttribute("data-precedence")) break;
						else if (name !== anyProps.rel || instance.getAttribute("href") !== (null == anyProps.href || "" === anyProps.href ? null : anyProps.href) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) || instance.getAttribute("title") !== (null == anyProps.title ? null : anyProps.title)) break;
						return instance;
					case "style":
						if (instance.hasAttribute("data-precedence")) break;
						return instance;
					case "script":
						name = instance.getAttribute("src");
						if ((name !== (null == anyProps.src ? null : anyProps.src) || instance.getAttribute("type") !== (null == anyProps.type ? null : anyProps.type) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) && name && instance.hasAttribute("async") && !instance.hasAttribute("itemprop")) break;
						return instance;
					default: return instance;
				}
				instance = getNextHydratable(instance.nextSibling);
				if (null === instance) break;
			}
			return null;
		}
		function canHydrateTextInstance(instance, text, inRootOrSingleton) {
			if ("" === text) return null;
			for (; 3 !== instance.nodeType;) {
				if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
				instance = getNextHydratable(instance.nextSibling);
				if (null === instance) return null;
			}
			return instance;
		}
		function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
			for (; 8 !== instance.nodeType;) {
				if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton) return null;
				instance = getNextHydratable(instance.nextSibling);
				if (null === instance) return null;
			}
			return instance;
		}
		function isSuspenseInstancePending(instance) {
			return "$?" === instance.data || "$~" === instance.data;
		}
		function isSuspenseInstanceFallback(instance) {
			return "$!" === instance.data || "$?" === instance.data && "loading" !== instance.ownerDocument.readyState;
		}
		function registerSuspenseInstanceRetry(instance, callback) {
			var ownerDocument = instance.ownerDocument;
			if ("$~" === instance.data) instance._reactRetry = callback;
			else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState) callback();
			else {
				var listener = function() {
					callback();
					ownerDocument.removeEventListener("DOMContentLoaded", listener);
				};
				ownerDocument.addEventListener("DOMContentLoaded", listener);
				instance._reactRetry = listener;
			}
		}
		function getNextHydratable(node) {
			for (; null != node; node = node.nextSibling) {
				var nodeType = node.nodeType;
				if (1 === nodeType || 3 === nodeType) break;
				if (8 === nodeType) {
					nodeType = node.data;
					if ("$" === nodeType || "$!" === nodeType || "$?" === nodeType || "$~" === nodeType || "&" === nodeType || "F!" === nodeType || "F" === nodeType) break;
					if ("/$" === nodeType || "/&" === nodeType) return null;
				}
			}
			return node;
		}
		var previousHydratableOnEnteringScopedSingleton = null;
		function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
			hydrationInstance = hydrationInstance.nextSibling;
			for (var depth = 0; hydrationInstance;) {
				if (8 === hydrationInstance.nodeType) {
					var data = hydrationInstance.data;
					if ("/$" === data || "/&" === data) {
						if (0 === depth) return getNextHydratable(hydrationInstance.nextSibling);
						depth--;
					} else "$" !== data && "$!" !== data && "$?" !== data && "$~" !== data && "&" !== data || depth++;
				}
				hydrationInstance = hydrationInstance.nextSibling;
			}
			return null;
		}
		function getParentHydrationBoundary(targetInstance) {
			targetInstance = targetInstance.previousSibling;
			for (var depth = 0; targetInstance;) {
				if (8 === targetInstance.nodeType) {
					var data = targetInstance.data;
					if ("$" === data || "$!" === data || "$?" === data || "$~" === data || "&" === data) {
						if (0 === depth) return targetInstance;
						depth--;
					} else "/$" !== data && "/&" !== data || depth++;
				}
				targetInstance = targetInstance.previousSibling;
			}
			return null;
		}
		function setFocusIfFocusable(node, focusOptions) {
			function handleFocus() {
				didFocus = !0;
			}
			if (node.ownerDocument.activeElement === node) return !0;
			var didFocus = !1;
			try {
				node.ownerDocument.addEventListener("focus", handleFocus, !0), (node.focus || HTMLElement.prototype.focus).call(node, focusOptions);
			} finally {
				node.ownerDocument.removeEventListener("focus", handleFocus, !0);
			}
			return didFocus;
		}
		function requestPostPaintCallback(callback) {
			localRequestAnimationFrame(function() {
				localRequestAnimationFrame(function(time) {
					return callback(time);
				});
			});
		}
		function resolveSingletonInstance(type, props, rootContainerInstance) {
			props = getOwnerDocumentFromRootContainer(rootContainerInstance);
			switch (type) {
				case "html":
					type = props.documentElement;
					if (!type) throw Error(formatProdErrorMessage(452));
					return type;
				case "head":
					type = props.head;
					if (!type) throw Error(formatProdErrorMessage(453));
					return type;
				case "body":
					type = props.body;
					if (!type) throw Error(formatProdErrorMessage(454));
					return type;
				default: throw Error(formatProdErrorMessage(451));
			}
		}
		function releaseSingletonInstance(instance, type, props) {
			for (var propKey in props) {
				var propValue = props[propKey];
				props.hasOwnProperty(propKey) && null != propValue && setProp(instance, type, propKey, null, emptyProps, propValue);
			}
			null != props.dangerouslySetInnerHTML && (instance.textContent = "");
			instance.onclick === noop$1 && (instance.onclick = null);
			detachDeletedInstance(instance);
		}
		function clearSingletonPreambleContribution(instance) {
			for (var attributes = instance.attributes; attributes.length;) instance.removeAttributeNode(attributes[0]);
			detachDeletedInstance(instance);
		}
		var preloadPropsMap = /* @__PURE__ */ new Map();
		var preconnectsSet = /* @__PURE__ */ new Set();
		function getHoistableRoot(container) {
			if ("function" === typeof container.getRootNode) {
				var rootNode = container.getRootNode();
				if (9 === rootNode.nodeType || 11 === rootNode.nodeType) return rootNode;
			}
			return 9 === container.nodeType ? container : container.ownerDocument;
		}
		var previousDispatcher = ReactDOMSharedInternals.d;
		ReactDOMSharedInternals.d = {
			f: flushSyncWork,
			r: requestFormReset,
			D: prefetchDNS,
			C: preconnect,
			L: preload,
			m: preloadModule,
			X: preinitScript,
			S: preinitStyle,
			M: preinitModuleScript
		};
		function flushSyncWork() {
			var previousWasRendering = previousDispatcher.f(), wasRendering = flushSyncWork$1();
			return previousWasRendering || wasRendering;
		}
		function requestFormReset(form) {
			var formInst = getInstanceFromNode(form);
			null !== formInst && 5 === formInst.tag && "form" === formInst.type ? requestFormReset$1(formInst) : previousDispatcher.r(form);
		}
		var globalDocument = "undefined" === typeof document ? null : document;
		function preconnectAs(rel, href, crossOrigin) {
			var ownerDocument = globalDocument;
			if (ownerDocument && "string" === typeof href && href) {
				var limitedEscapedHref = escapeSelectorAttributeValueInsideDoubleQuotes(href);
				limitedEscapedHref = "link[rel=\"" + rel + "\"][href=\"" + limitedEscapedHref + "\"]";
				"string" === typeof crossOrigin && (limitedEscapedHref += "[crossorigin=\"" + crossOrigin + "\"]");
				preconnectsSet.has(limitedEscapedHref) || (preconnectsSet.add(limitedEscapedHref), rel = {
					rel,
					crossOrigin,
					href
				}, null === ownerDocument.querySelector(limitedEscapedHref) && (href = ownerDocument.createElement("link"), setInitialProperties(href, "link", rel), markNodeAsHoistable(href), ownerDocument.head.appendChild(href)));
			}
		}
		function prefetchDNS(href) {
			previousDispatcher.D(href);
			preconnectAs("dns-prefetch", href, null);
		}
		function preconnect(href, crossOrigin) {
			previousDispatcher.C(href, crossOrigin);
			preconnectAs("preconnect", href, crossOrigin);
		}
		function preload(href, as, options) {
			previousDispatcher.L(href, as, options);
			var ownerDocument = globalDocument;
			if (ownerDocument && href && as) {
				var preloadSelector = "link[rel=\"preload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"]";
				"image" === as ? options && options.imageSrcSet ? (preloadSelector += "[imagesrcset=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSrcSet) + "\"]", "string" === typeof options.imageSizes && (preloadSelector += "[imagesizes=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(options.imageSizes) + "\"]")) : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]" : preloadSelector += "[href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]";
				var key = preloadSelector;
				switch (as) {
					case "style":
						key = getStyleKey(href);
						break;
					case "script": key = getScriptKey(href);
				}
				if (!(preloadPropsMap.has(key) || (href = assign({
					rel: "preload",
					href: "image" === as && options && options.imageSrcSet ? void 0 : href,
					as
				}, options), preloadPropsMap.set(key, href), null !== ownerDocument.querySelector(preloadSelector) || "style" === as && ownerDocument.querySelector(getStylesheetSelectorFromKey(key)) || "script" === as && ownerDocument.querySelector(getScriptSelectorFromKey(key))))) {
					var instance = ownerDocument.createElement("link");
					setInitialProperties(instance, "link", href);
					"style" === as && (instance[internalLoadPendingKey] = !0, instance.onload = instance.onerror = function() {
						clearPendingLoadOnNode(instance);
					});
					markNodeAsHoistable(instance);
					ownerDocument.head.appendChild(instance);
				}
			}
		}
		function preloadModule(href, options) {
			previousDispatcher.m(href, options);
			var ownerDocument = globalDocument;
			if (ownerDocument && href) {
				var as = options && "string" === typeof options.as ? options.as : "script", preloadSelector = "link[rel=\"modulepreload\"][as=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(as) + "\"][href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"]", key = preloadSelector;
				switch (as) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": key = getScriptKey(href);
				}
				if (!preloadPropsMap.has(key) && (href = assign({
					rel: "modulepreload",
					href
				}, options), preloadPropsMap.set(key, href), null === ownerDocument.querySelector(preloadSelector))) {
					switch (as) {
						case "audioworklet":
						case "paintworklet":
						case "serviceworker":
						case "sharedworker":
						case "worker":
						case "script": if (ownerDocument.querySelector(getScriptSelectorFromKey(key))) return;
					}
					as = ownerDocument.createElement("link");
					setInitialProperties(as, "link", href);
					markNodeAsHoistable(as);
					ownerDocument.head.appendChild(as);
				}
			}
		}
		function preinitStyle(href, precedence, options) {
			previousDispatcher.S(href, precedence, options);
			var ownerDocument = globalDocument;
			if (ownerDocument && href) {
				var styles = getResourcesFromRoot(ownerDocument).hoistableStyles, key = getStyleKey(href);
				precedence = precedence || "default";
				var resource = styles.get(key);
				if (!resource) {
					var state = {
						loading: 0,
						preload: null
					};
					if (resource = ownerDocument.querySelector(getStylesheetSelectorFromKey(key))) state.loading = 5;
					else {
						href = assign({
							rel: "stylesheet",
							href,
							"data-precedence": precedence
						}, options);
						(options = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(href, options);
						var link = resource = ownerDocument.createElement("link");
						markNodeAsHoistable(link);
						setInitialProperties(link, "link", href);
						link._p = new Promise(function(resolve, reject) {
							link.onload = resolve;
							link.onerror = reject;
						});
						link.addEventListener("load", function() {
							state.loading |= 1;
						});
						link.addEventListener("error", function() {
							state.loading |= 2;
						});
						state.loading |= 4;
						insertStylesheet(resource, precedence, ownerDocument);
					}
					resource = {
						type: "stylesheet",
						instance: resource,
						count: 1,
						state
					};
					styles.set(key, resource);
				}
			}
		}
		function preinitScript(src, options) {
			previousDispatcher.X(src, options);
			var ownerDocument = globalDocument;
			if (ownerDocument && src) {
				var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
				resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
					src,
					async: !0
				}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
					type: "script",
					instance: resource,
					count: 1,
					state: null
				}, scripts.set(key, resource));
			}
		}
		function preinitModuleScript(src, options) {
			previousDispatcher.M(src, options);
			var ownerDocument = globalDocument;
			if (ownerDocument && src) {
				var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
				resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({
					src,
					async: !0,
					type: "module"
				}, options), (options = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
					type: "script",
					instance: resource,
					count: 1,
					state: null
				}, scripts.set(key, resource));
			}
		}
		function getResource(type, currentProps, pendingProps, currentResource) {
			var JSCompiler_inline_result = (JSCompiler_inline_result = rootInstanceStackCursor.current) ? getHoistableRoot(JSCompiler_inline_result) : null;
			if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
			switch (type) {
				case "meta":
				case "title": return null;
				case "style": return "string" === typeof pendingProps.precedence && "string" === typeof pendingProps.href ? (pendingProps = getStyleKey(pendingProps.href), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
					type: "style",
					instance: null,
					count: 0,
					state: null
				}, currentProps.set(pendingProps, currentResource)), currentResource) : {
					type: "void",
					instance: null,
					count: 0,
					state: null
				};
				case "link":
					if ("stylesheet" === pendingProps.rel && "string" === typeof pendingProps.href && "string" === typeof pendingProps.precedence) {
						type = getStyleKey(pendingProps.href);
						var styles$268 = getResourcesFromRoot(JSCompiler_inline_result).hoistableStyles, resource$269 = styles$268.get(type);
						resource$269 || (JSCompiler_inline_result = JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result, resource$269 = {
							type: "stylesheet",
							instance: null,
							count: 0,
							state: {
								loading: 0,
								preload: null
							}
						}, styles$268.set(type, resource$269), (styles$268 = JSCompiler_inline_result.querySelector(getStylesheetSelectorFromKey(type))) ? styles$268._p || (resource$269.instance = styles$268, resource$269.state.loading = 5) : (styles$268 = preloadPropsMap.get(type), styles$268 || (styles$268 = {
							rel: "preload",
							as: "style",
							href: pendingProps.href,
							crossOrigin: pendingProps.crossOrigin,
							integrity: pendingProps.integrity,
							media: pendingProps.media,
							hrefLang: pendingProps.hrefLang,
							referrerPolicy: pendingProps.referrerPolicy
						}, preloadPropsMap.set(type, styles$268)), preloadStylesheet(JSCompiler_inline_result, type, styles$268, resource$269.state)));
						if (currentProps && null === currentResource) throw Error(formatProdErrorMessage(528, ""));
						return resource$269;
					}
					if (currentProps && null !== currentResource) throw Error(formatProdErrorMessage(529, ""));
					return null;
				case "script": return currentProps = pendingProps.async, pendingProps = pendingProps.src, "string" === typeof pendingProps && currentProps && "function" !== typeof currentProps && "symbol" !== typeof currentProps ? (pendingProps = getScriptKey(pendingProps), currentProps = getResourcesFromRoot(JSCompiler_inline_result).hoistableScripts, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
					type: "script",
					instance: null,
					count: 0,
					state: null
				}, currentProps.set(pendingProps, currentResource)), currentResource) : {
					type: "void",
					instance: null,
					count: 0,
					state: null
				};
				default: throw Error(formatProdErrorMessage(444, type));
			}
		}
		function getStyleKey(href) {
			return "href=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(href) + "\"";
		}
		function getStylesheetSelectorFromKey(key) {
			return "link[rel=\"stylesheet\"][" + key + "]";
		}
		function stylesheetPropsFromRawProps(rawProps) {
			return assign({}, rawProps, {
				"data-precedence": rawProps.precedence,
				precedence: null
			});
		}
		function preloadStylesheet(ownerDocument, key, preloadProps, state) {
			if (key = ownerDocument.querySelector("link[rel=\"preload\"][as=\"style\"][" + key + "]")) {
				if (!0 !== key[internalLoadPendingKey]) {
					state.loading = 1;
					return;
				}
			} else key = ownerDocument.createElement("link"), key[internalLoadPendingKey] = !0, key.onload = key.onerror = clearPendingLoadOnNode.bind(null, key), setInitialProperties(key, "link", preloadProps), markNodeAsHoistable(key), ownerDocument.head.appendChild(key);
			state.preload = key;
			key.addEventListener("load", function() {
				return state.loading |= 1;
			});
			key.addEventListener("error", function() {
				return state.loading |= 2;
			});
		}
		function getScriptKey(src) {
			return "[src=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(src) + "\"]";
		}
		function getScriptSelectorFromKey(key) {
			return "script[async]" + key;
		}
		function acquireResource(hoistableRoot, resource, props) {
			resource.count++;
			if (null === resource.instance) switch (resource.type) {
				case "style":
					var instance = hoistableRoot.querySelector("style[data-href~=\"" + escapeSelectorAttributeValueInsideDoubleQuotes(props.href) + "\"]");
					if (instance) return resource.instance = instance, markNodeAsHoistable(instance), instance;
					var styleProps = assign({}, props, {
						"data-href": props.href,
						"data-precedence": props.precedence,
						href: null,
						precedence: null
					});
					instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement("style");
					markNodeAsHoistable(instance);
					setInitialProperties(instance, "style", styleProps);
					insertStylesheet(instance, props.precedence, hoistableRoot);
					return resource.instance = instance;
				case "stylesheet":
					styleProps = getStyleKey(props.href);
					var instance$274 = hoistableRoot.querySelector(getStylesheetSelectorFromKey(styleProps));
					if (instance$274) return resource.state.loading |= 4, resource.instance = instance$274, markNodeAsHoistable(instance$274), instance$274;
					instance = stylesheetPropsFromRawProps(props);
					(styleProps = preloadPropsMap.get(styleProps)) && adoptPreloadPropsForStylesheet(instance, styleProps);
					instance$274 = (hoistableRoot.ownerDocument || hoistableRoot).createElement("link");
					markNodeAsHoistable(instance$274);
					var linkInstance = instance$274;
					linkInstance._p = new Promise(function(resolve, reject) {
						linkInstance.onload = resolve;
						linkInstance.onerror = reject;
					});
					setInitialProperties(instance$274, "link", instance);
					resource.state.loading |= 4;
					insertStylesheet(instance$274, props.precedence, hoistableRoot);
					return resource.instance = instance$274;
				case "script":
					instance$274 = getScriptKey(props.src);
					if (styleProps = hoistableRoot.querySelector(getScriptSelectorFromKey(instance$274))) return resource.instance = styleProps, markNodeAsHoistable(styleProps), styleProps;
					instance = props;
					if (styleProps = preloadPropsMap.get(instance$274)) instance = assign({}, props), adoptPreloadPropsForScript(instance, styleProps);
					hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
					styleProps = hoistableRoot.createElement("script");
					markNodeAsHoistable(styleProps);
					setInitialProperties(styleProps, "link", instance);
					hoistableRoot.head.appendChild(styleProps);
					return resource.instance = styleProps;
				case "void": return null;
				default: throw Error(formatProdErrorMessage(443, resource.type));
			}
			else "stylesheet" === resource.type && 0 === (resource.state.loading & 4) && (instance = resource.instance, resource.state.loading |= 4, insertStylesheet(instance, props.precedence, hoistableRoot));
			return resource.instance;
		}
		function insertStylesheet(instance, precedence, root) {
			for (var nodes = root.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), last = nodes.length ? nodes[nodes.length - 1] : null, prior = last, i = 0; i < nodes.length; i++) {
				var node = nodes[i];
				if (node.dataset.precedence === precedence) prior = node;
				else if (prior !== last) break;
			}
			prior ? prior.parentNode.insertBefore(instance, prior.nextSibling) : (precedence = 9 === root.nodeType ? root.head : root, precedence.insertBefore(instance, precedence.firstChild));
		}
		function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
			stylesheetProps.crossOrigin ??= preloadProps.crossOrigin;
			stylesheetProps.referrerPolicy ??= preloadProps.referrerPolicy;
			stylesheetProps.title ??= preloadProps.title;
		}
		function adoptPreloadPropsForScript(scriptProps, preloadProps) {
			scriptProps.crossOrigin ??= preloadProps.crossOrigin;
			scriptProps.referrerPolicy ??= preloadProps.referrerPolicy;
			scriptProps.integrity ??= preloadProps.integrity;
		}
		var tagCaches = null;
		function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
			if (null === tagCaches) {
				var cache = /* @__PURE__ */ new Map();
				var caches = tagCaches = /* @__PURE__ */ new Map();
				caches.set(ownerDocument, cache);
			} else caches = tagCaches, cache = caches.get(ownerDocument), cache || (cache = /* @__PURE__ */ new Map(), caches.set(ownerDocument, cache));
			if (cache.has(type)) return cache;
			cache.set(type, null);
			ownerDocument = ownerDocument.getElementsByTagName(type);
			for (caches = 0; caches < ownerDocument.length; caches++) {
				var node = ownerDocument[caches];
				if (!(node[internalHoistableMarker] || node[internalInstanceKey] || "link" === type && "stylesheet" === node.getAttribute("rel")) && "http://www.w3.org/2000/svg" !== node.namespaceURI) {
					var nodeKey = node.getAttribute(keyAttribute) || "";
					nodeKey = type + nodeKey;
					var existing = cache.get(nodeKey);
					existing ? existing.push(node) : cache.set(nodeKey, [node]);
				}
			}
			return cache;
		}
		function mountHoistable(hoistableRoot, type, instance) {
			hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
			hoistableRoot.head.insertBefore(instance, "title" === type ? hoistableRoot.querySelector("head > title") : null);
		}
		function isHostHoistableType(type, props, hostContext) {
			if (1 === hostContext || null != props.itemProp) return !1;
			switch (type) {
				case "meta":
				case "title": return !0;
				case "style":
					if ("string" !== typeof props.precedence || "string" !== typeof props.href || "" === props.href) break;
					return !0;
				case "link":
					if ("string" !== typeof props.rel || "string" !== typeof props.href || "" === props.href || props.onLoad || props.onError) break;
					switch (props.rel) {
						case "stylesheet": return type = props.disabled, "string" === typeof props.precedence && null == type;
						default: return !0;
					}
				case "script": if (props.async && "function" !== typeof props.async && "symbol" !== typeof props.async && !props.onLoad && !props.onError && props.src && "string" === typeof props.src) return !0;
			}
			return !1;
		}
		function maySuspendCommit(type, props) {
			return "img" === type && null != props.src && "" !== props.src && null == props.onLoad && "lazy" !== props.loading;
		}
		function preloadResource(resource) {
			return "stylesheet" === resource.type && 0 === (resource.state.loading & 3) ? !1 : !0;
		}
		function estimateImageBytes(instance) {
			return (instance.width || 100) * (instance.height || 100) * ("number" === typeof devicePixelRatio ? devicePixelRatio : 1) * .25;
		}
		function suspendInstance(state, instance) {
			"function" === typeof instance.decode && (state.imgCount++, instance.complete || (state.imgBytes += estimateImageBytes(instance), state.suspenseyImages.push(instance)), state = onUnsuspendImg.bind(state), instance.decode().then(state, state));
		}
		function suspendResource(state, hoistableRoot, resource, props) {
			if ("stylesheet" === resource.type && ("string" !== typeof props.media || !1 !== matchMedia(props.media).matches) && 0 === (resource.state.loading & 4)) {
				if (null === resource.instance) {
					var key = getStyleKey(props.href), instance = hoistableRoot.querySelector(getStylesheetSelectorFromKey(key));
					if (instance) {
						hoistableRoot = instance._p;
						null !== hoistableRoot && "object" === typeof hoistableRoot && "function" === typeof hoistableRoot.then && (state.count++, state = onUnsuspend.bind(state), hoistableRoot.then(state, state));
						resource.state.loading |= 4;
						resource.instance = instance;
						markNodeAsHoistable(instance);
						return;
					}
					instance = hoistableRoot.ownerDocument || hoistableRoot;
					props = stylesheetPropsFromRawProps(props);
					(key = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(props, key);
					instance = instance.createElement("link");
					markNodeAsHoistable(instance);
					var linkInstance = instance;
					linkInstance._p = new Promise(function(resolve, reject) {
						linkInstance.onload = resolve;
						linkInstance.onerror = reject;
					});
					setInitialProperties(instance, "link", props);
					resource.instance = instance;
				}
				null === state.stylesheets && (state.stylesheets = /* @__PURE__ */ new Map());
				state.stylesheets.set(resource, hoistableRoot);
				(hoistableRoot = resource.state.preload) && 0 === (resource.state.loading & 3) && (state.count++, resource = onUnsuspend.bind(state), hoistableRoot.addEventListener("load", resource), hoistableRoot.addEventListener("error", resource));
			}
		}
		var estimatedBytesWithinLimit = 0;
		function waitForCommitToBeReady(state, timeoutOffset) {
			state.stylesheets && 0 === state.count && insertSuspendedStylesheets(state, state.stylesheets);
			return 0 < state.count || 0 < state.imgCount ? function(commit) {
				var stylesheetTimer = setTimeout(function() {
					state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets);
					if (state.unsuspend) {
						var unsuspend = state.unsuspend;
						state.unsuspend = null;
						unsuspend();
					}
				}, 6e4 + timeoutOffset);
				0 < state.imgBytes && 0 === estimatedBytesWithinLimit && (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
				var imgTimer = setTimeout(function() {
					state.waitingForImages = !1;
					if (0 === state.count && (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend)) {
						var unsuspend = state.unsuspend;
						state.unsuspend = null;
						unsuspend();
					}
				}, (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) + timeoutOffset);
				state.unsuspend = commit;
				return function() {
					state.unsuspend = null;
					clearTimeout(stylesheetTimer);
					clearTimeout(imgTimer);
				};
			} : null;
		}
		function checkIfFullyUnsuspended(state) {
			if (0 === state.count && (0 === state.imgCount || !state.waitingForImages)) {
				if (state.stylesheets) insertSuspendedStylesheets(state, state.stylesheets);
				else if (state.unsuspend) {
					var unsuspend = state.unsuspend;
					state.unsuspend = null;
					unsuspend();
				}
			}
		}
		function onUnsuspend() {
			this.count--;
			checkIfFullyUnsuspended(this);
		}
		function onUnsuspendImg() {
			this.imgCount--;
			checkIfFullyUnsuspended(this);
		}
		var precedencesByRoot = null;
		function insertSuspendedStylesheets(state, resources) {
			state.stylesheets = null;
			null !== state.unsuspend && (state.count++, precedencesByRoot = /* @__PURE__ */ new Map(), resources.forEach(insertStylesheetIntoRoot, state), precedencesByRoot = null, onUnsuspend.call(state));
		}
		function insertStylesheetIntoRoot(root, resource) {
			if (!(resource.state.loading & 4)) {
				var precedences = precedencesByRoot.get(root);
				if (precedences) var last = precedences.get(null);
				else {
					precedences = /* @__PURE__ */ new Map();
					precedencesByRoot.set(root, precedences);
					for (var nodes = root.querySelectorAll("link[data-precedence],style[data-precedence]"), i = 0; i < nodes.length; i++) {
						var node = nodes[i];
						if ("LINK" === node.nodeName || "not all" !== node.getAttribute("media")) precedences.set(node.dataset.precedence, node), last = node;
					}
					last && precedences.set(null, last);
				}
				nodes = resource.instance;
				node = nodes.getAttribute("data-precedence");
				i = precedences.get(node) || last;
				i === last && precedences.set(null, nodes);
				precedences.set(node, nodes);
				this.count++;
				last = onUnsuspend.bind(this);
				nodes.addEventListener("load", last);
				nodes.addEventListener("error", last);
				i ? i.parentNode.insertBefore(nodes, i.nextSibling) : (root = 9 === root.nodeType ? root.head : root, root.insertBefore(nodes, root.firstChild));
				resource.state.loading |= 4;
			}
		}
		var HostTransitionContext = {
			$$typeof: REACT_CONTEXT_TYPE,
			Provider: null,
			Consumer: null,
			_currentValue: sharedNotPendingObject,
			_currentValue2: sharedNotPendingObject,
			_threadCount: 0
		};
		function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
			this.tag = 1;
			this.containerInfo = containerInfo;
			this.pingCache = this.current = this.pendingChildren = null;
			this.timeoutHandle = -1;
			this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null;
			this.callbackPriority = 0;
			this.expirationTimes = createLaneMap(-1);
			this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
			this.entanglements = createLaneMap(0);
			this.hiddenUpdates = createLaneMap(null);
			this.identifierPrefix = identifierPrefix;
			this.onUncaughtError = onUncaughtError;
			this.onCaughtError = onCaughtError;
			this.onRecoverableError = onRecoverableError;
			this.pooledCache = null;
			this.pooledCacheLanes = 0;
			this.formState = formState;
			this.transitionTypes = null;
			this.incompleteTransitions = /* @__PURE__ */ new Map();
		}
		function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
			containerInfo = new FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState);
			tag = 1;
			!0 === isStrictMode && (tag |= 24);
			isStrictMode = createFiberImplClass(3, null, null, tag);
			containerInfo.current = isStrictMode;
			isStrictMode.stateNode = containerInfo;
			tag = createCache();
			tag.refCount++;
			containerInfo.pooledCache = tag;
			tag.refCount++;
			isStrictMode.memoizedState = {
				element: initialChildren,
				isDehydrated: hydrate,
				cache: tag
			};
			initializeUpdateQueue(isStrictMode);
			return containerInfo;
		}
		function getContextForSubtree(parentComponent) {
			if (!parentComponent) return emptyContextObject;
			parentComponent = emptyContextObject;
			return parentComponent;
		}
		function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
			parentComponent = getContextForSubtree(parentComponent);
			null === container.context ? container.context = parentComponent : container.pendingContext = parentComponent;
			container = createUpdate(lane);
			container.payload = { element };
			callback = void 0 === callback ? null : callback;
			null !== callback && (container.callback = callback);
			element = enqueueUpdate(rootFiber, container, lane);
			null !== element && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
		}
		function markRetryLaneImpl(fiber, retryLane) {
			fiber = fiber.memoizedState;
			if (null !== fiber && null !== fiber.dehydrated) {
				var a = fiber.retryLane;
				fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
			}
		}
		function markRetryLaneIfNotHydrated(fiber, retryLane) {
			markRetryLaneImpl(fiber, retryLane);
			(fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
		}
		function attemptContinuousHydration(fiber) {
			if (13 === fiber.tag || 31 === fiber.tag) {
				var root = enqueueConcurrentRenderForLane(fiber, 67108864);
				null !== root && scheduleUpdateOnFiber(root, fiber, 67108864);
				markRetryLaneIfNotHydrated(fiber, 67108864);
			}
		}
		function attemptHydrationAtCurrentPriority(fiber) {
			if (13 === fiber.tag || 31 === fiber.tag) {
				var lane = requestUpdateLane();
				lane = getBumpedLaneForHydrationByLane(lane);
				var root = enqueueConcurrentRenderForLane(fiber, lane);
				null !== root && scheduleUpdateOnFiber(root, fiber, lane);
				markRetryLaneIfNotHydrated(fiber, lane);
			}
		}
		var _enabled = !0;
		function dispatchDiscreteEvent(domEventName, eventSystemFlags, container, nativeEvent) {
			var prevTransition = ReactSharedInternals.T;
			ReactSharedInternals.T = null;
			var previousPriority = ReactDOMSharedInternals.p;
			try {
				ReactDOMSharedInternals.p = 2, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
			} finally {
				ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
			}
		}
		function dispatchContinuousEvent(domEventName, eventSystemFlags, container, nativeEvent) {
			var prevTransition = ReactSharedInternals.T;
			ReactSharedInternals.T = null;
			var previousPriority = ReactDOMSharedInternals.p;
			try {
				ReactDOMSharedInternals.p = 8, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
			} finally {
				ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
			}
		}
		function dispatchEvent(domEventName, eventSystemFlags, targetContainer, nativeEvent) {
			if (_enabled) {
				var blockedOn = findInstanceBlockingEvent(nativeEvent);
				if (null === blockedOn) dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer), clearIfContinuousEvent(domEventName, nativeEvent);
				else if (queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)) nativeEvent.stopPropagation();
				else if (clearIfContinuousEvent(domEventName, nativeEvent), eventSystemFlags & 4 && -1 < discreteReplayableEvents.indexOf(domEventName)) {
					for (; null !== blockedOn;) {
						var fiber = getInstanceFromNode(blockedOn);
						if (null !== fiber) switch (fiber.tag) {
							case 3:
								fiber = fiber.stateNode;
								if (fiber.current.memoizedState.isDehydrated) {
									var lanes = getHighestPriorityLanes(fiber.pendingLanes);
									if (0 !== lanes) {
										var root = fiber;
										root.pendingLanes |= 2;
										for (root.entangledLanes |= 2; lanes;) {
											var lane = 1 << 31 - clz32(lanes);
											root.entanglements[1] |= lane;
											lanes &= ~lane;
										}
										ensureRootIsScheduled(fiber);
										0 === (executionContext & 6) && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0, !1));
									}
								}
								break;
							case 31:
							case 13: root = enqueueConcurrentRenderForLane(fiber, 2), null !== root && scheduleUpdateOnFiber(root, fiber, 2), flushSyncWork$1(), markRetryLaneIfNotHydrated(fiber, 2);
						}
						fiber = findInstanceBlockingEvent(nativeEvent);
						null === fiber && dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, return_targetInst, targetContainer);
						if (fiber === blockedOn) break;
						blockedOn = fiber;
					}
					null !== blockedOn && nativeEvent.stopPropagation();
				} else dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, null, targetContainer);
			}
		}
		function findInstanceBlockingEvent(nativeEvent) {
			nativeEvent = getEventTarget(nativeEvent);
			return findInstanceBlockingTarget(nativeEvent);
		}
		var return_targetInst = null;
		function findInstanceBlockingTarget(targetNode) {
			return_targetInst = null;
			targetNode = getClosestInstanceFromNode(targetNode);
			if (null !== targetNode) {
				var nearestMounted = getNearestMountedFiber(targetNode);
				if (null === nearestMounted) targetNode = null;
				else {
					var tag = nearestMounted.tag;
					if (13 === tag) {
						targetNode = getSuspenseInstanceFromFiber(nearestMounted);
						if (null !== targetNode) return targetNode;
						targetNode = null;
					} else if (31 === tag) {
						targetNode = getActivityInstanceFromFiber(nearestMounted);
						if (null !== targetNode) return targetNode;
						targetNode = null;
					} else if (3 === tag) {
						if (nearestMounted.stateNode.current.memoizedState.isDehydrated) return 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
						targetNode = null;
					} else nearestMounted !== targetNode && (targetNode = null);
				}
			}
			return_targetInst = targetNode;
			return null;
		}
		function getEventPriority(domEventName) {
			switch (domEventName) {
				case "beforetoggle":
				case "cancel":
				case "click":
				case "close":
				case "contextmenu":
				case "copy":
				case "cut":
				case "auxclick":
				case "dblclick":
				case "dragend":
				case "dragstart":
				case "drop":
				case "focusin":
				case "focusout":
				case "input":
				case "invalid":
				case "keydown":
				case "keypress":
				case "keyup":
				case "mousedown":
				case "mouseup":
				case "paste":
				case "pause":
				case "play":
				case "pointercancel":
				case "pointerdown":
				case "pointerup":
				case "ratechange":
				case "reset":
				case "seeked":
				case "submit":
				case "toggle":
				case "touchcancel":
				case "touchend":
				case "touchstart":
				case "volumechange":
				case "change":
				case "selectionchange":
				case "textInput":
				case "compositionstart":
				case "compositionend":
				case "compositionupdate":
				case "beforeblur":
				case "afterblur":
				case "beforeinput":
				case "blur":
				case "fullscreenchange":
				case "fullscreenerror":
				case "focus":
				case "hashchange":
				case "popstate":
				case "select":
				case "selectstart": return 2;
				case "drag":
				case "dragenter":
				case "dragexit":
				case "dragleave":
				case "dragover":
				case "mousemove":
				case "mouseout":
				case "mouseover":
				case "pointermove":
				case "pointerout":
				case "pointerover":
				case "resize":
				case "scroll":
				case "touchmove":
				case "wheel":
				case "mouseenter":
				case "mouseleave":
				case "pointerenter":
				case "pointerleave": return 8;
				case "message": switch (getCurrentPriorityLevel()) {
					case ImmediatePriority: return 2;
					case UserBlockingPriority: return 8;
					case NormalPriority$1:
					case LowPriority: return 32;
					case IdlePriority: return 268435456;
					default: return 32;
				}
				default: return 32;
			}
		}
		var hasScheduledReplayAttempt = !1;
		var queuedFocus = null;
		var queuedDrag = null;
		var queuedMouse = null;
		var queuedPointers = /* @__PURE__ */ new Map();
		var queuedPointerCaptures = /* @__PURE__ */ new Map();
		var queuedExplicitHydrationTargets = [];
		var discreteReplayableEvents = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
		function clearIfContinuousEvent(domEventName, nativeEvent) {
			switch (domEventName) {
				case "focusin":
				case "focusout":
					queuedFocus = null;
					break;
				case "dragenter":
				case "dragleave":
					queuedDrag = null;
					break;
				case "mouseover":
				case "mouseout":
					queuedMouse = null;
					break;
				case "pointerover":
				case "pointerout":
					queuedPointers.delete(nativeEvent.pointerId);
					break;
				case "gotpointercapture":
				case "lostpointercapture": queuedPointerCaptures.delete(nativeEvent.pointerId);
			}
		}
		function accumulateOrCreateContinuousQueuedReplayableEvent(existingQueuedEvent, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
			if (null === existingQueuedEvent || existingQueuedEvent.nativeEvent !== nativeEvent) return existingQueuedEvent = {
				blockedOn,
				domEventName,
				eventSystemFlags,
				nativeEvent,
				targetContainers: [targetContainer]
			}, null !== blockedOn && (blockedOn = getInstanceFromNode(blockedOn), null !== blockedOn && attemptContinuousHydration(blockedOn)), existingQueuedEvent;
			existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
			blockedOn = existingQueuedEvent.targetContainers;
			null !== targetContainer && -1 === blockedOn.indexOf(targetContainer) && blockedOn.push(targetContainer);
			return existingQueuedEvent;
		}
		function queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
			switch (domEventName) {
				case "focusin": return queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(queuedFocus, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
				case "dragenter": return queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(queuedDrag, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
				case "mouseover": return queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(queuedMouse, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent), !0;
				case "pointerover":
					var pointerId = nativeEvent.pointerId;
					queuedPointers.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointers.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent));
					return !0;
				case "gotpointercapture": return pointerId = nativeEvent.pointerId, queuedPointerCaptures.set(pointerId, accumulateOrCreateContinuousQueuedReplayableEvent(queuedPointerCaptures.get(pointerId) || null, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent)), !0;
			}
			return !1;
		}
		function attemptExplicitHydrationTarget(queuedTarget) {
			var targetInst = getClosestInstanceFromNode(queuedTarget.target);
			if (null !== targetInst) {
				var nearestMounted = getNearestMountedFiber(targetInst);
				if (null !== nearestMounted) {
					if (targetInst = nearestMounted.tag, 13 === targetInst) {
						if (targetInst = getSuspenseInstanceFromFiber(nearestMounted), null !== targetInst) {
							queuedTarget.blockedOn = targetInst;
							runWithPriority(queuedTarget.priority, function() {
								attemptHydrationAtCurrentPriority(nearestMounted);
							});
							return;
						}
					} else if (31 === targetInst) {
						if (targetInst = getActivityInstanceFromFiber(nearestMounted), null !== targetInst) {
							queuedTarget.blockedOn = targetInst;
							runWithPriority(queuedTarget.priority, function() {
								attemptHydrationAtCurrentPriority(nearestMounted);
							});
							return;
						}
					} else if (3 === targetInst && nearestMounted.stateNode.current.memoizedState.isDehydrated) {
						queuedTarget.blockedOn = 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
						return;
					}
				}
			}
			queuedTarget.blockedOn = null;
		}
		function attemptReplayContinuousQueuedEvent(queuedEvent) {
			if (null !== queuedEvent.blockedOn) return !1;
			for (var targetContainers = queuedEvent.targetContainers; 0 < targetContainers.length;) {
				var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
				if (null === nextBlockedOn) {
					nextBlockedOn = queuedEvent.nativeEvent;
					var nativeEventClone = new nextBlockedOn.constructor(nextBlockedOn.type, nextBlockedOn);
					currentReplayingEvent = nativeEventClone;
					nextBlockedOn.target.dispatchEvent(nativeEventClone);
					currentReplayingEvent = null;
				} else return targetContainers = getInstanceFromNode(nextBlockedOn), null !== targetContainers && attemptContinuousHydration(targetContainers), queuedEvent.blockedOn = nextBlockedOn, !1;
				targetContainers.shift();
			}
			return !0;
		}
		function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
			attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
		}
		function replayUnblockedEvents() {
			hasScheduledReplayAttempt = !1;
			null !== queuedFocus && attemptReplayContinuousQueuedEvent(queuedFocus) && (queuedFocus = null);
			null !== queuedDrag && attemptReplayContinuousQueuedEvent(queuedDrag) && (queuedDrag = null);
			null !== queuedMouse && attemptReplayContinuousQueuedEvent(queuedMouse) && (queuedMouse = null);
			queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
			queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
		}
		function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
			queuedEvent.blockedOn === unblocked && (queuedEvent.blockedOn = null, hasScheduledReplayAttempt || (hasScheduledReplayAttempt = !0, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, replayUnblockedEvents)));
		}
		var lastScheduledReplayQueue = null;
		function scheduleReplayQueueIfNeeded(formReplayingQueue) {
			lastScheduledReplayQueue !== formReplayingQueue && (lastScheduledReplayQueue = formReplayingQueue, Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, function() {
				lastScheduledReplayQueue === formReplayingQueue && (lastScheduledReplayQueue = null);
				for (var i = 0; i < formReplayingQueue.length; i += 3) {
					var form = formReplayingQueue[i], submitterOrAction = formReplayingQueue[i + 1], formData = formReplayingQueue[i + 2];
					if ("function" !== typeof submitterOrAction) if (null === findInstanceBlockingTarget(submitterOrAction || form)) continue;
					else break;
					var formInst = getInstanceFromNode(form);
					null !== formInst && (formReplayingQueue.splice(i, 3), i -= 3, startHostTransition(formInst, {
						pending: !0,
						data: formData,
						method: form.method,
						action: submitterOrAction
					}, submitterOrAction, formData));
				}
			}));
		}
		function retryIfBlockedOn(unblocked) {
			function unblock(queuedEvent) {
				return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
			}
			null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
			null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
			null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
			queuedPointers.forEach(unblock);
			queuedPointerCaptures.forEach(unblock);
			for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
				var queuedTarget = queuedExplicitHydrationTargets[i];
				queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
			}
			for (; 0 < queuedExplicitHydrationTargets.length && (i = queuedExplicitHydrationTargets[0], null === i.blockedOn);) attemptExplicitHydrationTarget(i), null === i.blockedOn && queuedExplicitHydrationTargets.shift();
			i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
			if (null != i) for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
				var form = i[queuedTarget], submitterOrAction = i[queuedTarget + 1], formProps = form[internalPropsKey] || null;
				if ("function" === typeof submitterOrAction) formProps || scheduleReplayQueueIfNeeded(i);
				else if (formProps) {
					var action = null;
					if (submitterOrAction && submitterOrAction.hasAttribute("formAction")) {
						if (form = submitterOrAction, formProps = submitterOrAction[internalPropsKey] || null) action = formProps.formAction;
						else if (null !== findInstanceBlockingTarget(form)) continue;
					} else action = formProps.action;
					"function" === typeof action ? i[queuedTarget + 1] = action : (i.splice(queuedTarget, 3), queuedTarget -= 3);
					scheduleReplayQueueIfNeeded(i);
				}
			}
		}
		function defaultOnDefaultTransitionIndicator() {
			function handleNavigate(event) {
				event.canIntercept && "react-transition" === event.info && event.intercept({
					handler: function() {
						return new Promise(function(resolve) {
							return pendingResolve = resolve;
						});
					},
					focusReset: "manual",
					scroll: "manual"
				});
			}
			function handleNavigateComplete() {
				null !== pendingResolve && (pendingResolve(), pendingResolve = null);
				isCancelled || setTimeout(startFakeNavigation, 20);
			}
			function startFakeNavigation() {
				if (!isCancelled && !navigation.transition) {
					var currentEntry = navigation.currentEntry;
					currentEntry && null != currentEntry.url && navigation.navigate(currentEntry.url, {
						state: currentEntry.getState(),
						info: "react-transition",
						history: "replace"
					});
				}
			}
			if ("object" === typeof navigation) {
				var isCancelled = !1, pendingResolve = null;
				navigation.addEventListener("navigate", handleNavigate);
				navigation.addEventListener("navigatesuccess", handleNavigateComplete);
				navigation.addEventListener("navigateerror", handleNavigateComplete);
				setTimeout(startFakeNavigation, 100);
				return function() {
					isCancelled = !0;
					navigation.removeEventListener("navigate", handleNavigate);
					navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
					navigation.removeEventListener("navigateerror", handleNavigateComplete);
					null !== pendingResolve && (pendingResolve(), pendingResolve = null);
				};
			}
		}
		function ReactDOMRoot(internalRoot) {
			this._internalRoot = internalRoot;
		}
		ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render = function(children) {
			var root = this._internalRoot;
			if (null === root) throw Error(formatProdErrorMessage(409));
			updateContainerImpl(root.current, requestUpdateLane(), children, root, null, null);
		};
		ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount = function() {
			var root = this._internalRoot;
			if (null !== root) {
				this._internalRoot = null;
				var container = root.containerInfo;
				updateContainerImpl(root.current, 2, null, root, null, null);
				flushSyncWork$1();
				container[internalContainerInstanceKey] = null;
			}
		};
		function ReactDOMHydrationRoot(internalRoot) {
			this._internalRoot = internalRoot;
		}
		ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function(target) {
			if (target) {
				var updatePriority = resolveUpdatePriority();
				target = {
					blockedOn: null,
					target,
					priority: updatePriority
				};
				for (var i = 0; i < queuedExplicitHydrationTargets.length && 0 !== updatePriority && updatePriority < queuedExplicitHydrationTargets[i].priority; i++);
				queuedExplicitHydrationTargets.splice(i, 0, target);
				0 === i && attemptExplicitHydrationTarget(target);
			}
		};
		var isomorphicReactPackageVersion$jscomp$inline_2043 = React.version;
		if ("19.3.1" !== isomorphicReactPackageVersion$jscomp$inline_2043) throw Error(formatProdErrorMessage(527, isomorphicReactPackageVersion$jscomp$inline_2043, "19.3.1"));
		ReactDOMSharedInternals.findDOMNode = function(componentOrElement) {
			var fiber = componentOrElement._reactInternals;
			if (void 0 === fiber) {
				if ("function" === typeof componentOrElement.render) throw Error(formatProdErrorMessage(188));
				componentOrElement = Object.keys(componentOrElement).join(",");
				throw Error(formatProdErrorMessage(268, componentOrElement));
			}
			componentOrElement = findCurrentFiberUsingSlowPath(fiber);
			componentOrElement = null !== componentOrElement ? findCurrentHostFiberImpl(componentOrElement) : null;
			componentOrElement = null === componentOrElement ? null : componentOrElement.stateNode;
			return componentOrElement;
		};
		var internals$jscomp$inline_2586 = {
			bundleType: 0,
			version: "19.3.1",
			rendererPackageName: "react-dom",
			currentDispatcherRef: ReactSharedInternals,
			reconcilerVersion: "19.3.1"
		};
		if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
			var hook$jscomp$inline_2587 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
			if (!hook$jscomp$inline_2587.isDisabled && hook$jscomp$inline_2587.supportsFiber) try {
				rendererID = hook$jscomp$inline_2587.inject(internals$jscomp$inline_2586), injectedHook = hook$jscomp$inline_2587;
			} catch (err) {}
		}
		exports.createRoot = function(container, options) {
			if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
			var isStrictMode = !1, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError;
			null !== options && void 0 !== options && (!0 === options.unstable_strictMode && (isStrictMode = !0), void 0 !== options.identifierPrefix && (identifierPrefix = options.identifierPrefix), void 0 !== options.onUncaughtError && (onUncaughtError = options.onUncaughtError), void 0 !== options.onCaughtError && (onCaughtError = options.onCaughtError), void 0 !== options.onRecoverableError && (onRecoverableError = options.onRecoverableError));
			options = createFiberRoot(container, 1, !1, null, null, isStrictMode, identifierPrefix, null, onUncaughtError, onCaughtError, onRecoverableError, defaultOnDefaultTransitionIndicator);
			container[internalContainerInstanceKey] = options.current;
			listenToAllSupportedEvents(container);
			return new ReactDOMRoot(options);
		};
	}));
	// node_modules/react-dom/client.js
	var require_client = /* @__PURE__ */ __commonJSMin(((exports, module) => {
		function checkDCE() {
			if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") return;
			try {
				__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
			} catch (err) {
				console.error(err);
			}
		}
		checkDCE();
		module.exports = require_react_dom_client_production();
	}));
	// node_modules/lucide-react/dist/esm/shared/src/utils.js
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
	var toCamelCase = (string) => string.replace(/^([A-Z])|[\s-_]+(\w)/g, (match, p1, p2) => p2 ? p2.toUpperCase() : p1.toLowerCase());
	var toPascalCase = (string) => {
		const camelCase = toCamelCase(string);
		return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
	};
	var mergeClasses = (...classes) => classes.filter((className, index, array) => {
		return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
	}).join(" ").trim();
	var hasA11yProp = (props) => {
		for (const prop in props) if (prop.startsWith("aria-") || prop === "role" || prop === "title") return true;
	};
	// node_modules/lucide-react/dist/esm/defaultAttributes.js
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var defaultAttributes = {
		xmlns: "http://www.w3.org/2000/svg",
		width: 24,
		height: 24,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 2,
		strokeLinecap: "round",
		strokeLinejoin: "round"
	};
	// node_modules/lucide-react/dist/esm/Icon.js
	var import_react = require_react();
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Icon = (0, import_react.forwardRef)(({ color = "currentColor", size = 24, strokeWidth = 2, absoluteStrokeWidth, className = "", children, iconNode, ...rest }, ref) => (0, import_react.createElement)("svg", {
		ref,
		...defaultAttributes,
		width: size,
		height: size,
		stroke: color,
		strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
		className: mergeClasses("lucide", className),
		...!children && !hasA11yProp(rest) && { "aria-hidden": "true" },
		...rest
	}, [...iconNode.map(([tag, attrs]) => (0, import_react.createElement)(tag, attrs)), ...Array.isArray(children) ? children : [children]]));
	// node_modules/lucide-react/dist/esm/createLucideIcon.js
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var createLucideIcon = (iconName, iconNode) => {
		const Component = (0, import_react.forwardRef)(({ className, ...props }, ref) => (0, import_react.createElement)(Icon, {
			ref,
			iconNode,
			className: mergeClasses(`lucide-${toKebabCase(toPascalCase(iconName))}`, `lucide-${iconName}`, className),
			...props
		}));
		Component.displayName = toPascalCase(iconName);
		return Component;
	};
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var ArrowUp = createLucideIcon("arrow-up", [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Beef = createLucideIcon("beef", [
		["path", {
			d: "M16.4 13.7A6.5 6.5 0 1 0 6.28 6.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3",
			key: "cisjcv"
		}],
		["path", {
			d: "m18.5 6 2.19 4.5a6.48 6.48 0 0 1-2.29 7.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5",
			key: "5byaag"
		}],
		["circle", {
			cx: "12.5",
			cy: "8.5",
			r: "2.5",
			key: "9738u8"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Cake = createLucideIcon("cake", [
		["path", {
			d: "M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8",
			key: "1w3rig"
		}],
		["path", {
			d: "M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1",
			key: "n2jgmb"
		}],
		["path", {
			d: "M2 21h20",
			key: "1nyx9w"
		}],
		["path", {
			d: "M7 8v3",
			key: "1qtyvj"
		}],
		["path", {
			d: "M12 8v3",
			key: "hwp4zt"
		}],
		["path", {
			d: "M17 8v3",
			key: "1i6e5u"
		}],
		["path", {
			d: "M7 4h.01",
			key: "1bh4kh"
		}],
		["path", {
			d: "M12 4h.01",
			key: "1ujb9j"
		}],
		["path", {
			d: "M17 4h.01",
			key: "1upcoc"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var ExternalLink = createLucideIcon("external-link", [
		["path", {
			d: "M15 3h6v6",
			key: "1q9fwt"
		}],
		["path", {
			d: "M10 14 21 3",
			key: "gplh6r"
		}],
		["path", {
			d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
			key: "a6xqqp"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var EyeOff = createLucideIcon("eye-off", [
		["path", {
			d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
			key: "ct8e1f"
		}],
		["path", {
			d: "M14.084 14.158a3 3 0 0 1-4.242-4.242",
			key: "151rxh"
		}],
		["path", {
			d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
			key: "13bj9a"
		}],
		["path", {
			d: "m2 2 20 20",
			key: "1ooewy"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var FileArchive = createLucideIcon("file-archive", [
		["path", {
			d: "M10 12v-1",
			key: "v7bkov"
		}],
		["path", {
			d: "M10 18v-2",
			key: "1cjy8d"
		}],
		["path", {
			d: "M10 7V6",
			key: "dljcrl"
		}],
		["path", {
			d: "M14 2v4a2 2 0 0 0 2 2h4",
			key: "tnqrlb"
		}],
		["path", {
			d: "M15.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 .274 1.01",
			key: "gkbcor"
		}],
		["circle", {
			cx: "10",
			cy: "20",
			r: "2",
			key: "1xzdoj"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Flame = createLucideIcon("flame", [["path", {
		d: "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4",
		key: "1slcih"
	}]]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Globe = createLucideIcon("globe", [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",
			key: "13o1zl"
		}],
		["path", {
			d: "M2 12h20",
			key: "9i4pu4"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Leaf = createLucideIcon("leaf", [["path", {
		d: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z",
		key: "nnexq3"
	}], ["path", {
		d: "M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12",
		key: "mt58a7"
	}]]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var LoaderCircle = createLucideIcon("loader-circle", [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Minus = createLucideIcon("minus", [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}]]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Monitor = createLucideIcon("monitor", [
		["rect", {
			width: "20",
			height: "14",
			x: "2",
			y: "3",
			rx: "2",
			key: "48i651"
		}],
		["line", {
			x1: "8",
			x2: "16",
			y1: "21",
			y2: "21",
			key: "1svkeh"
		}],
		["line", {
			x1: "12",
			x2: "12",
			y1: "17",
			y2: "21",
			key: "vw1qmm"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Palette = createLucideIcon("palette", [
		["path", {
			d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z",
			key: "e79jfc"
		}],
		["circle", {
			cx: "13.5",
			cy: "6.5",
			r: ".5",
			fill: "currentColor",
			key: "1okk4w"
		}],
		["circle", {
			cx: "17.5",
			cy: "10.5",
			r: ".5",
			fill: "currentColor",
			key: "f64h9f"
		}],
		["circle", {
			cx: "6.5",
			cy: "12.5",
			r: ".5",
			fill: "currentColor",
			key: "qy21gx"
		}],
		["circle", {
			cx: "8.5",
			cy: "7.5",
			r: ".5",
			fill: "currentColor",
			key: "fotxhn"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Plus = createLucideIcon("plus", [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var RefreshCw = createLucideIcon("refresh-cw", [
		["path", {
			d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
			key: "v9h5vc"
		}],
		["path", {
			d: "M21 3v5h-5",
			key: "1q7to0"
		}],
		["path", {
			d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
			key: "3uifl3"
		}],
		["path", {
			d: "M8 16H3v5",
			key: "1cv678"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Search = createLucideIcon("search", [["path", {
		d: "m21 21-4.34-4.34",
		key: "14j7rj"
	}], ["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}]]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var ShoppingBag = createLucideIcon("shopping-bag", [
		["path", {
			d: "M16 10a4 4 0 0 1-8 0",
			key: "1ltviw"
		}],
		["path", {
			d: "M3.103 6.034h17.794",
			key: "awc11p"
		}],
		["path", {
			d: "M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z",
			key: "o988cm"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Smartphone = createLucideIcon("smartphone", [["rect", {
		width: "14",
		height: "20",
		x: "5",
		y: "2",
		rx: "2",
		ry: "2",
		key: "1yt0o3"
	}], ["path", {
		d: "M12 18h.01",
		key: "mhygvu"
	}]]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Snowflake = createLucideIcon("snowflake", [
		["path", {
			d: "m10 20-1.25-2.5L6 18",
			key: "18frcb"
		}],
		["path", {
			d: "M10 4 8.75 6.5 6 6",
			key: "7mghy3"
		}],
		["path", {
			d: "m14 20 1.25-2.5L18 18",
			key: "1chtki"
		}],
		["path", {
			d: "m14 4 1.25 2.5L18 6",
			key: "1b4wsy"
		}],
		["path", {
			d: "m17 21-3-6h-4",
			key: "15hhxa"
		}],
		["path", {
			d: "m17 3-3 6 1.5 3",
			key: "11697g"
		}],
		["path", {
			d: "M2 12h6.5L10 9",
			key: "kv9z4n"
		}],
		["path", {
			d: "m20 10-1.5 2 1.5 2",
			key: "1swlpi"
		}],
		["path", {
			d: "M22 12h-6.5L14 15",
			key: "1mxi28"
		}],
		["path", {
			d: "m4 10 1.5 2L4 14",
			key: "k9enpj"
		}],
		["path", {
			d: "m7 21 3-6-1.5-3",
			key: "j8hb9u"
		}],
		["path", {
			d: "m7 3 3 6h4",
			key: "1otusx"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Star = createLucideIcon("star", [["path", {
		d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",
		key: "r04s7s"
	}]]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Trash2 = createLucideIcon("trash-2", [
		["path", {
			d: "M10 11v6",
			key: "nco0om"
		}],
		["path", {
			d: "M14 11v6",
			key: "outv1u"
		}],
		["path", {
			d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
			key: "miytrc"
		}],
		["path", {
			d: "M3 6h18",
			key: "d0wm0j"
		}],
		["path", {
			d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
			key: "e791ji"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Utensils = createLucideIcon("utensils", [
		["path", {
			d: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2",
			key: "cjf0a3"
		}],
		["path", {
			d: "M7 2v20",
			key: "1473qp"
		}],
		["path", {
			d: "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7",
			key: "j28e5"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var Wine = createLucideIcon("wine", [
		["path", {
			d: "M8 22h8",
			key: "rmew8v"
		}],
		["path", {
			d: "M7 10h10",
			key: "1101jm"
		}],
		["path", {
			d: "M12 15v7",
			key: "t2xh3l"
		}],
		["path", {
			d: "M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z",
			key: "10ffi3"
		}]
	]);
	/**
	* @license lucide-react v0.546.0 - ISC
	*
	* This source code is licensed under the ISC license.
	* See the LICENSE file in the root directory of this source tree.
	*/
	var X = createLucideIcon("x", [["path", {
		d: "M18 6 6 18",
		key: "1bl5f8"
	}], ["path", {
		d: "m6 6 12 12",
		key: "d8bk6v"
	}]]);
	// client/export-entry/stubs.tsx
	var import_client = require_client();
	function useAuthStub() {
		return {
			authReady: false,
			acctUser: null,
			isAuthenticated: false
		};
	}
	function getSessionToken() {
		return null;
	}
	var api = {
		async publishMenu() {
			throw new Error("Indisponível na versão estática.");
		},
		async unpublishMenu() {
			throw new Error("Indisponível na versão estática.");
		},
		async updateMenu() {
			throw new Error("Indisponível na versão estática.");
		},
		async exportMenuPdf() {
			throw new Error("Indisponível na versão estática.");
		},
		async exportMenuZip() {
			throw new Error("Indisponível na versão estática.");
		},
		async getMenuQrCode() {
			throw new Error("Indisponível na versão estática.");
		},
		async publishSnapshot() {
			return { ok: false };
		},
		async deleteSnapshot() {
			return { ok: false };
		}
	};
	async function publishMenuStub() {
		throw new Error("Indisponível na versão estática.");
	}
	async function unpublishMenuStub() {
		throw new Error("Indisponível na versão estática.");
	}
	async function updateMenuStub() {
		throw new Error("Indisponível na versão estática.");
	}
	async function getLargePhotoCached() {
		return null;
	}
	async function getSiteThumbnailsCached() {
		return {};
	}
	function sanitizeReviewItemId(itemId) {
		return String(itemId ?? "").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 60) || "item";
	}
	function formatDeviceRatedLabel(nota) {
		return `Você avaliou: ${"★".repeat(Math.min(5, Math.max(1, Math.round(nota))))}`;
	}
	function getLocalSubmittedReview() {
		return null;
	}
	async function getRatingsSummaryCached() {
		return {
			items: {},
			hasSummaryDoc: false
		};
	}
	async function listItemReviewsPage() {
		return {
			items: [],
			lastCursor: null,
			hasMore: false
		};
	}
	async function submitSiteItemReview() {
		throw new Error("Indisponível na versão estática.");
	}
	function CheckoutPlaceholder() {
		return null;
	}
	function handleCheckout() {}
	function PublishModal() {
		return null;
	}
	function ThemeCustomizerDrawer() {
		return null;
	}
	function isFsPhotoRef(url) {
		return typeof url === "string" && url.startsWith("fsphoto:") && url.length > 8;
	}
	function getFsPhotoItemId(url) {
		if (!isFsPhotoRef(url)) return null;
		return String(url).slice(8).trim() || null;
	}
	function sanitizePhotoDocId(rawId) {
		return String(rawId || "").trim().replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
	}
	/**
	* Para fotos de busca (Unsplash e Pexels), solicita a versão otimizada pela própria API:
	* - Cards: 360px de largura
	* - Modal: 720px de largura
	* Mantém inalteradas URLs próprias, data URLs e referências fsphoto:.
	*/
	function formatStockPhotoUrl(url, width) {
		if (!url || typeof url !== "string") return "";
		const trimmed = url.trim();
		if (!trimmed || trimmed.startsWith("data:") || trimmed.startsWith("fsphoto:") || trimmed.startsWith("/")) return trimmed;
		try {
			const parsed = new URL(trimmed);
			const host = parsed.hostname.toLowerCase();
			if (host.includes("unsplash.com")) {
				parsed.searchParams.set("w", String(width));
				parsed.searchParams.set("q", "70");
				if (!parsed.searchParams.has("auto")) parsed.searchParams.set("auto", "format");
				if (!parsed.searchParams.has("fit")) parsed.searchParams.set("fit", "crop");
				return parsed.toString();
			}
			if (host.includes("pexels.com")) {
				parsed.searchParams.set("auto", "compress");
				parsed.searchParams.set("cs", "tinysrgb");
				parsed.searchParams.set("w", String(width));
				return parsed.toString();
			}
			return trimmed;
		} catch {
			return trimmed;
		}
	}
	// client/lib/adaptiveScale.ts
	function getAdaptiveScale(itemCount) {
		if (itemCount <= 10) return {
			tier: "large",
			label: "Escala Grande",
			ruleSummary: "1 a 10 itens · Imagem 96×96px · Título 20px",
			imageSizePx: 96,
			titleFontPx: 20,
			truncateDescription: false
		};
		if (itemCount <= 30) return {
			tier: "medium",
			label: "Escala Média",
			ruleSummary: "11 a 30 itens · Imagem 72×72px · Título 18px",
			imageSizePx: 72,
			titleFontPx: 18,
			truncateDescription: false
		};
		return {
			tier: "compact",
			label: "Escala Compacta",
			ruleSummary: "> 30 itens · Imagem 56×56px · Título 16px · Descrição truncada",
			imageSizePx: 56,
			titleFontPx: 16,
			truncateDescription: true
		};
	}
	function formatDescriptionForScale(description, truncate) {
		const clean = (description || "").trim();
		if (!truncate || clean.length <= 72) return clean;
		return `${clean.slice(0, 69).trimEnd()}...`;
	}
	function formatBRL(value) {
		return `R$ ${Number(value || 0).toLocaleString("pt-BR", {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		})}`;
	}
	// client/types.ts
	var THEME_CATALOG = {
		japones: {
			id: "japones",
			name: "Modelo 1 — Japonês",
			subtitle: "Noise + Glassmorphism & Dourado · Playfair Display",
			bg: "#0f0f11",
			card: "rgba(26, 26, 30, 0.72)",
			accent: "#d4af37",
			text: "#f5f5f4",
			muted: "#a1a1aa",
			fontDisplay: "'Playfair Display', Georgia, serif",
			fontBody: "'Inter', system-ui, sans-serif"
		},
		brasileiro: {
			id: "brasileiro",
			name: "Modelo 2 — Brasileiro",
			subtitle: "Verde-Oliva Radial & Kraft · Lora & Nunito",
			bg: "#0b1f16",
			card: "#1c2a22",
			accent: "#facc15",
			text: "#f6f4ec",
			muted: "#c2ccc4",
			fontDisplay: "'Lora', Georgia, serif",
			fontBody: "'Nunito', system-ui, sans-serif"
		},
		arabe: {
			id: "arabe",
			name: "Modelo 3 — Árabe",
			subtitle: "Areia Escura, Terracota & Arabescos · Cinzel",
			bg: "#1a1510",
			card: "#2e1f18",
			accent: "#d97736",
			text: "#f7efe5",
			muted: "#cbb8a6",
			fontDisplay: "'Cinzel', Georgia, serif",
			fontBody: "'Montserrat', system-ui, sans-serif"
		},
		neutro: {
			id: "neutro",
			name: "Modelo 4 — Neutro Clássico",
			subtitle: "Off-White #faf9f6 & Sombra Suave · Cormorant Garamond",
			bg: "#faf9f6",
			card: "#ffffff",
			accent: "#1a1a1a",
			text: "#1a1a1a",
			muted: "#57534e",
			fontDisplay: "'Cormorant Garamond', Georgia, serif",
			fontBody: "'Inter', system-ui, sans-serif"
		},
		"bar-hamburgueria": {
			id: "bar-hamburgueria",
			name: "Modelo 5 — Bar & Hamburgueria",
			subtitle: "Urbano Tijolo & Laranja Neon · Bebas Neue & Roboto",
			bg: "#0a0a0a",
			card: "#171717",
			accent: "#ff5a1f",
			text: "#fafafa",
			muted: "#a1a1aa",
			fontDisplay: "'Bebas Neue', 'Oswald', Impact, sans-serif",
			fontBody: "'Roboto', system-ui, sans-serif"
		}
	};
	// shared/topo.ts
	/**
	* /shared/topo.ts
	* Gerador compartilhado do fundo topográfico obrigatório:
	* viewBox 1000x2000, exatamente 6 linhas com 1 ondulação larga (comprimento 1400, amplitude 350),
	* espaçamento vertical de 320, 5 faixas intermediárias de degradê (0 -> 0.14 -> 0),
	* inclinação rotate(-10 500 1000) e máscara radial suave nas bordas.
	*/
	var TOPO_BAND_PATHS = [
		0,
		1,
		2,
		3,
		4
	].map((i) => {
		const y1 = 400 + i * 320;
		const y2 = 400 + (i + 1) * 320;
		return `M -200 ${y1} C 150 ${y1 - 350}, 550 ${y1 - 350}, 600 ${y1} S 1050 ${y1 + 350}, 1200 ${y1} L 1200 ${y2} C 1050 ${y2 + 350}, 750 ${y2 + 350}, 600 ${y2} S 150 ${y2 - 350}, -200 ${y2} Z`;
	});
	var TOPO_LINE_PATHS = [
		0,
		1,
		2,
		3,
		4,
		5
	].map((i) => {
		const y = 400 + i * 320;
		return `M -200 ${y} C 150 ${y - 350}, 550 ${y - 350}, 600 ${y} S 1050 ${y + 350}, 1200 ${y}`;
	});
	// node_modules/react/cjs/react-jsx-runtime.production.js
	/**
	* @license React
	* react-jsx-runtime.production.js
	*
	* Copyright (c) Meta Platforms, Inc. and affiliates.
	*
	* This source code is licensed under the MIT license found in the
	* LICENSE file in the root directory of this source tree.
	*/
	var require_react_jsx_runtime_production = /* @__PURE__ */ __commonJSMin(((exports) => {
		var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
		var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
		function jsxProd(type, config, maybeKey) {
			var key = null;
			void 0 !== maybeKey && (key = "" + maybeKey);
			void 0 !== config.key && (key = "" + config.key);
			if ("key" in config) {
				maybeKey = {};
				for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
			} else maybeKey = config;
			config = maybeKey.ref;
			return {
				$$typeof: REACT_ELEMENT_TYPE,
				type,
				key,
				ref: void 0 !== config ? config : null,
				props: maybeKey
			};
		}
		exports.Fragment = REACT_FRAGMENT_TYPE;
		exports.jsx = jsxProd;
		exports.jsxs = jsxProd;
	}));
	// client/components/TopoBackground.tsx
	/**
	* /client/components/TopoBackground.tsx
	* Fundo topográfico fixo obrigatório (1000x2000, 6 curvas longas com 1 ondulação completa,
	* 5 faixas de degradê 0 -> 0.14 -> 0 entre as linhas, máscara radial e rotação -10°).
	*/
	var import_jsx_runtime = (/* @__PURE__ */ __commonJSMin(((exports, module) => {
		module.exports = require_react_jsx_runtime_production();
	})))();
	function TopoBackground({ accent, bg, isLight = false }) {
		const rawId = (0, import_react.useId)().replace(/:/g, "");
		const glowId = `topoGlow-${rawId}`;
		const fadeId = `topoFade-${rawId}`;
		const maskId = `topoMask-${rawId}`;
		const bandPeakOpacity = isLight ? "0.10" : "0.14";
		const lineOpacity = isLight ? "0.14" : "0.25";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 1000 2000",
			preserveAspectRatio: "xMidYMid slice",
			"aria-hidden": "true",
			"data-bg": bg,
			style: {
				position: "fixed",
				inset: 0,
				width: "100%",
				height: "100%",
				zIndex: 0,
				pointerEvents: "none"
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: glowId,
					x1: "0",
					y1: "0",
					x2: "1",
					y2: "1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "0%",
							stopColor: accent,
							stopOpacity: "0"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "50%",
							stopColor: accent,
							stopOpacity: bandPeakOpacity
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "100%",
							stopColor: accent,
							stopOpacity: "0"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
					id: fadeId,
					cx: "50%",
					cy: "50%",
					r: "70%",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "55%",
						stopColor: "#fff",
						stopOpacity: "1"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "100%",
						stopColor: "#fff",
						stopOpacity: "0"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("mask", {
					id: maskId,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						width: "1000",
						height: "2000",
						fill: `url(#${fadeId})`
					})
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				mask: `url(#${maskId})`,
				transform: "rotate(-10 500 1000)",
				children: [TOPO_BAND_PATHS.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d,
					fill: `url(#${glowId})`
				}, `g${i}`)), TOPO_LINE_PATHS.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d,
					stroke: accent,
					strokeWidth: "1.5",
					fill: "none",
					strokeLinecap: "round",
					opacity: lineOpacity
				}, `l${i}`))]
			})]
		});
	}
	// shared/doodles.ts
	var MOTIFS = {
		carpaccio: {
			viewBox: "0 0 52 44",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M8 24C8 14.5 16.5 8 27 8C37.5 8 44 14 44 22C44 30.5 36.5 36 26 36C15.5 36 8 31.5 8 24Z"
				},
				{
					tag: "path",
					d: "M14 25C15 18 22 14 31 14C37 14 41 18 41 23"
				},
				{
					tag: "path",
					d: "M17 21C22 19 27 21 32 18"
				},
				{
					tag: "path",
					d: "M16 28C22 26 28 29 35 26"
				},
				{
					tag: "circle",
					cx: 24,
					cy: 23,
					r: 1.4
				},
				{
					tag: "circle",
					cx: 31,
					cy: 22,
					r: 1.2
				}
			]
		},
		burrata: {
			viewBox: "0 0 48 48",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M20 7L22 12H26L28 7"
				},
				{
					tag: "path",
					d: "M21 12H27"
				},
				{
					tag: "path",
					d: "M21 12C13 13 8 20 8 28C8 35 12 39 17 38.5C19.5 38.2 20 42 22.5 42C25 42 25.5 37.5 28 38C30.5 38.5 31 41 33.5 40.5C36 40 40 35.5 40 28C40 20 35 13 27 12"
				},
				{
					tag: "path",
					d: "M14 27C17 30 21 29 24 31C27 33 31 30 34 27"
				},
				{
					tag: "path",
					d: "M13 38.5C12.5 41 14 43 16 42.5C18 42 18 39 17.5 38"
				}
			]
		},
		bruschetta: {
			viewBox: "0 0 52 44",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M7 26L14 14C19 10 35 10 41 15L45 25C43 32 35 35 24 35C14 35 8 31 7 26Z"
				},
				{
					tag: "path",
					d: "M11 26C17 30 34 30 42 24"
				},
				{
					tag: "path",
					d: "M19 18L23 15L26 19L22 22Z"
				},
				{
					tag: "path",
					d: "M28 17L32 14L35 18L31 21Z"
				},
				{
					tag: "path",
					d: "M24 14C24 10 28 7 32 7C32 11 28 14 24 14Z"
				}
			]
		},
		cheese: {
			viewBox: "0 0 48 40",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M7 21L33 10L41 19V31L7 33V21Z"
				},
				{
					tag: "line",
					x1: 7,
					y1: 21,
					x2: 41,
					y2: 19
				},
				{
					tag: "circle",
					cx: 18,
					cy: 26,
					r: 2.3
				},
				{
					tag: "circle",
					cx: 29,
					cy: 24,
					r: 1.8
				},
				{
					tag: "circle",
					cx: 35,
					cy: 27,
					r: 1.4
				}
			]
		},
		pasta: {
			viewBox: "0 0 48 48",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "line",
					x1: 11,
					y1: 7,
					x2: 18,
					y2: 24
				},
				{
					tag: "line",
					x1: 15,
					y1: 6,
					x2: 21,
					y2: 23
				},
				{
					tag: "line",
					x1: 19,
					y1: 5,
					x2: 24,
					y2: 22
				},
				{
					tag: "path",
					d: "M14 27C17 22 31 22 34 27C36 31 31 35 24 35C17 35 12 31 14 27Z"
				},
				{
					tag: "path",
					d: "M16 30C20 27.5 28 27.5 32 30"
				},
				{
					tag: "path",
					d: "M9 38C15 42 33 42 39 38"
				}
			]
		},
		pizza: {
			viewBox: "0 0 44 44",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M9 12C17 7 27 7 35 12L22 39L9 12Z"
				},
				{
					tag: "path",
					d: "M11 16C18 12 26 12 33 16"
				},
				{
					tag: "circle",
					cx: 20,
					cy: 21,
					r: 2.2
				},
				{
					tag: "circle",
					cx: 26,
					cy: 25,
					r: 2
				},
				{
					tag: "circle",
					cx: 21,
					cy: 30,
					r: 1.5
				}
			]
		},
		burger: {
			viewBox: "0 0 46 42",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M9 18C9 11 15 7 23 7C31 7 37 11 37 18H9Z"
				},
				{
					tag: "path",
					d: "M8 22H38"
				},
				{
					tag: "path",
					d: "M10 22L15 26L21 22L27 26L33 22L36 25"
				},
				{
					tag: "path",
					d: "M9 28H37V32C37 34.2 35.2 36 33 36H13C10.8 36 9 34.2 9 32V28Z"
				},
				{
					tag: "line",
					x1: 18,
					y1: 12,
					x2: 20,
					y2: 12
				},
				{
					tag: "line",
					x1: 26,
					y1: 11,
					x2: 28,
					y2: 11
				}
			]
		},
		snack: {
			viewBox: "0 0 48 38",
			strokeWidth: 1.4,
			primitives: [{
				tag: "path",
				d: "M8 26C8 15 15 9 24 9C33 9 40 15 40 26L36 29L30 27L24 30L18 27L12 29L8 26Z"
			}, {
				tag: "path",
				d: "M14 23C18 18 30 18 34 23"
			}]
		},
		shrimp: {
			viewBox: "0 0 44 44",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M32 14C28 9 18 9 13 15C8 21 10 30 17 34C21 36 26 35 28 32L33 35L31 29C27 30 22 30 19 27C16 24 16 19 20 16C24 13 29 14 32 14Z"
				},
				{
					tag: "path",
					d: "M17 12L12 8M20 11L18 6"
				},
				{
					tag: "circle",
					cx: 26,
					cy: 13.5,
					r: 1.1
				}
			]
		},
		dessert: {
			viewBox: "0 0 46 44",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M10 30L14 16H32L36 30H10Z"
				},
				{
					tag: "path",
					d: "M13 16C14 13 17 12 23 12C29 12 32 13 33 16"
				},
				{
					tag: "path",
					d: "M14 19C16 23 19 19 22 22C25 25 28 19 32 21"
				},
				{
					tag: "line",
					x1: 7,
					y1: 34,
					x2: 39,
					y2: 34
				}
			]
		},
		coffee: {
			viewBox: "0 0 46 44",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M11 19H31V28C31 32.4 27.4 36 23 36H19C14.6 36 11 32.4 11 28V19Z"
				},
				{
					tag: "path",
					d: "M31 21H34C36.2 21 37.5 22.5 37.5 24.5C37.5 26.5 36.2 28 34 28H31"
				},
				{
					tag: "line",
					x1: 8,
					y1: 39,
					x2: 34,
					y2: 39
				},
				{
					tag: "path",
					d: "M17 15C15.5 12 18.5 10 17 7"
				},
				{
					tag: "path",
					d: "M24 15C22.5 12 25.5 10 24 7"
				}
			]
		},
		bean: {
			viewBox: "0 0 48 48",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M15 9C22 6 31 10 32 19C33 27.5 25 34 16.5 31.5C12 30.2 9.5 26 11.4 22.3C12.8 19.6 16.5 19.5 16.5 16.2C16.5 13.5 12 10.4 15 9Z"
				},
				{
					tag: "path",
					d: "M19 17.2C20.5 19.2 20.5 21.8 18.8 23.8"
				},
				{
					tag: "path",
					d: "M29 25C34 23 40 26 40.5 32C41 37.5 35.5 41.5 30 39.8C27 38.8 25.5 36.2 26.7 33.8C27.6 32 30 31.8 30 29.6C30 28 27 26 29 25Z"
				},
				{
					tag: "path",
					d: "M31.8 30.6C32.8 32 32.8 33.8 31.6 35.2"
				}
			]
		},
		chickpea: {
			viewBox: "0 0 48 48",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M14 14C19 9 29 10 31 17C32.5 22.5 28 28 22 29C15.5 30 10 25 11 19C11.4 16.6 12.6 15.2 14 14Z"
				},
				{
					tag: "path",
					d: "M14 14C15.5 16 17 16.5 19 15.5"
				},
				{
					tag: "path",
					d: "M21 15C22.5 18 22 22 19.5 25"
				},
				{
					tag: "path",
					d: "M29 29C33 26 40 27.5 41 32.5C42 37 38 41 33 40.5C28 40 25.5 36 27 32C27.5 30.6 28.2 29.7 29 29Z"
				},
				{
					tag: "path",
					d: "M33.5 31C34.5 33 34 35.5 32.5 37.5"
				},
				{
					tag: "path",
					d: "M9 32C12 29.5 17 31 17.5 35C18 38.5 14.5 41.5 11 40.5C8 39.5 6.5 36 8 33.5C8.3 32.8 8.6 32.3 9 32Z"
				}
			]
		},
		fish: {
			viewBox: "0 0 48 32",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M4 16C11 6.8 24.5 6.2 34 15C38.2 11 42.6 9.2 45 9.2C43 13.2 43 18.8 45 22.8C42.6 22.8 38.2 21 34 17C24.5 25.8 11 25.2 4 16Z"
				},
				{
					tag: "circle",
					cx: 12.5,
					cy: 15,
					r: 1.4
				},
				{
					tag: "path",
					d: "M19.5 11.5C21.3 14.1 21.3 17.9 19.5 20.5"
				}
			]
		},
		chopsticks: {
			viewBox: "0 0 48 48",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "line",
					x1: 8,
					y1: 38,
					x2: 39,
					y2: 7
				},
				{
					tag: "line",
					x1: 14,
					y1: 42,
					x2: 43,
					y2: 14
				},
				{
					tag: "path",
					d: "M9 27H29C29 33 24.5 37 19 37C13.5 37 9 33 9 27Z"
				},
				{
					tag: "line",
					x1: 15,
					y1: 39.5,
					x2: 23,
					y2: 39.5
				}
			]
		},
		sakura: {
			viewBox: "0 0 48 48",
			strokeWidth: 1.3,
			primitives: [
				{
					tag: "circle",
					cx: 24,
					cy: 24,
					r: 2.8
				},
				{
					tag: "path",
					d: "M24 21C21.5 15 20 9 22.4 7.4L24 9.5L25.6 7.4C28 9 26.5 15 24 21Z"
				},
				{
					tag: "path",
					d: "M26.8 23.1C32.2 19.3 38 17.2 39.8 19.5L37.5 21.2L39.6 22.9C38.1 25.4 32.3 24.4 26.8 23.1Z"
				},
				{
					tag: "path",
					d: "M25.7 26.3C30.2 31.3 33.4 36.6 31.2 38.6L29.1 36.9L27.9 39.4C25.2 38.6 25.2 32.3 25.7 26.3Z"
				},
				{
					tag: "path",
					d: "M22.3 26.3C22.8 32.3 22.8 38.6 20.1 39.4L18.9 36.9L16.8 38.6C14.6 36.6 17.8 31.3 22.3 26.3Z"
				},
				{
					tag: "path",
					d: "M21.2 23.1C15.7 24.4 9.9 25.4 8.4 22.9L10.5 21.2L8.2 19.5C10 17.2 15.8 19.3 21.2 23.1Z"
				}
			]
		},
		bone: {
			viewBox: "0 0 48 26",
			strokeWidth: 1.4,
			primitives: [{
				tag: "path",
				d: "M10.5 13C8 13 6 11 6 8.5C6 6 8 4 10.5 4C12.7 4 14.5 5.5 14.9 7.5H33.1C33.5 5.5 35.3 4 37.5 4C40 4 42 6 42 8.5C42 11 40 13 37.5 13C40 13 42 15 42 17.5C42 20 40 22 37.5 22C35.3 22 33.5 20.5 33.1 18.5H14.9C14.5 20.5 12.7 22 10.5 22C8 22 6 20 6 17.5C6 15 8 13 10.5 13Z"
			}]
		},
		smoke: {
			viewBox: "0 0 40 48",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M11 42C7 35 15 28 11 20C7 14 14 8 11 4"
				},
				{
					tag: "path",
					d: "M20 44C16 36 24 27 19 18C15 12 22 7 20 3"
				},
				{
					tag: "path",
					d: "M29 40C26 34 32 28 28 21C25 16 30 11 28 7"
				}
			]
		},
		glass: {
			viewBox: "0 0 40 48",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M10 12L13.2 42H26.8L30 12"
				},
				{
					tag: "path",
					d: "M10 12C10 10.4 14.5 9.2 20 9.2C25.5 9.2 30 10.4 30 12C30 13.6 25.5 14.8 20 14.8C14.5 14.8 10 13.6 10 12Z"
				},
				{
					tag: "path",
					d: "M22.5 14L27 4.5H32.5"
				},
				{
					tag: "path",
					d: "M15.5 24.5L19.5 21.5L22.5 25.5L18.5 28.5Z"
				}
			]
		},
		wineglass: {
			viewBox: "0 0 40 48",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M12 8H28L27 17C26.5 22 23.5 25.5 20 25.5C16.5 25.5 13.5 22 13 17L12 8Z"
				},
				{
					tag: "line",
					x1: 20,
					y1: 25.5,
					x2: 20,
					y2: 41
				},
				{
					tag: "line",
					x1: 14,
					y1: 41,
					x2: 26,
					y2: 41
				},
				{
					tag: "path",
					d: "M13.5 16.5C16 15.5 24 17.5 26.5 16.5"
				}
			]
		},
		bottle: {
			viewBox: "0 0 36 48",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M15 4H21V11L25 17V42C25 43.1 24.1 44 23 44H13C11.9 44 11 43.1 11 42V17L15 11V4Z"
				},
				{
					tag: "line",
					x1: 14.5,
					y1: 7.5,
					x2: 21.5,
					y2: 7.5
				},
				{
					tag: "path",
					d: "M11 24H25V35H11"
				}
			]
		},
		can: {
			viewBox: "0 0 36 48",
			strokeWidth: 1.4,
			primitives: [
				{
					tag: "path",
					d: "M10 12L12.2 8.5H23.8L26 12V40L23.8 43H12.2L10 40V12Z"
				},
				{
					tag: "line",
					x1: 10,
					y1: 13,
					x2: 26,
					y2: 13
				},
				{
					tag: "line",
					x1: 10,
					y1: 38.5,
					x2: 26,
					y2: 38.5
				},
				{
					tag: "line",
					x1: 15,
					y1: 20,
					x2: 21,
					y2: 29
				}
			]
		},
		alcoholWarning: {
			viewBox: "0 0 54 48",
			strokeWidth: 1.45,
			primitives: [
				{
					tag: "path",
					d: "M12 6H18V13L22 19V40C22 41.2 21.1 42 20 42H10C8.9 42 8 41.2 8 40V19L12 13V6Z"
				},
				{
					tag: "line",
					x1: 11.5,
					y1: 9.5,
					x2: 18.5,
					y2: 9.5
				},
				{
					tag: "path",
					d: "M8 25H22V34H8"
				},
				{
					tag: "circle",
					cx: 38,
					cy: 26,
					r: 12
				},
				{
					tag: "line",
					x1: 29,
					y1: 26,
					x2: 33,
					y2: 26
				},
				{
					tag: "line",
					x1: 31,
					y1: 24,
					x2: 31,
					y2: 28
				},
				{
					tag: "path",
					d: "M35.2 23.5L36.8 22V30"
				},
				{
					tag: "circle",
					cx: 42.5,
					cy: 24.1,
					r: 1.8
				},
				{
					tag: "circle",
					cx: 42.5,
					cy: 28,
					r: 2
				}
			]
		},
		leaf: {
			viewBox: "0 0 40 40",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M8 32C8 17.5 17.5 8 32 8C32 22.5 22.5 32 8 32Z"
				},
				{
					tag: "line",
					x1: 8,
					y1: 32,
					x2: 25,
					y2: 15
				},
				{
					tag: "line",
					x1: 15,
					y1: 25,
					x2: 15,
					y2: 19
				},
				{
					tag: "line",
					x1: 19,
					y1: 21,
					x2: 25,
					y2: 21
				}
			]
		},
		cutlery: {
			viewBox: "0 0 40 40",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "line",
					x1: 11,
					y1: 33,
					x2: 27,
					y2: 17
				},
				{
					tag: "path",
					d: "M24 14L29 9M27 17L32 12M30 20L35 15"
				},
				{
					tag: "path",
					d: "M23.5 13.5C25.5 17 26.5 18 30.5 20.5"
				},
				{
					tag: "line",
					x1: 29,
					y1: 33,
					x2: 12,
					y2: 16
				},
				{
					tag: "path",
					d: "M12 16C9.5 13.5 9 9.5 11.5 7L19 14.5"
				}
			]
		},
		waves: {
			viewBox: "0 0 48 28",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M4 8C9 4.5 14 4.5 19 8C24 11.5 29 11.5 34 8C38 5.2 41.5 5.2 44 7"
				},
				{
					tag: "path",
					d: "M4 15.5C9 12 14 12 19 15.5C24 19 29 19 34 15.5C38 12.7 41.5 12.7 44 14.5"
				},
				{
					tag: "path",
					d: "M7 22.5C11.5 19.5 16 19.5 20.5 22.5C25 25.5 29.5 25.5 34 22.5"
				}
			]
		},
		star: {
			viewBox: "0 0 40 40",
			strokeWidth: 1.25,
			primitives: [{
				tag: "path",
				d: "M20 4L23.8 16.2L36 20L23.8 23.8L20 36L16.2 23.8L4 20L16.2 16.2Z"
			}, {
				tag: "circle",
				cx: 20,
				cy: 20,
				r: 4.5
			}]
		},
		wineCombo: {
			viewBox: "0 0 80 68",
			strokeWidth: 1.2,
			primitives: [
				{
					tag: "path",
					d: "M21 6H29V15L35 23V58C35 60.2 33.2 62 31 62H19C16.8 62 15 60.2 15 58V23L21 15V6Z"
				},
				{
					tag: "line",
					x1: 20.5,
					y1: 10.5,
					x2: 29.5,
					y2: 10.5
				},
				{
					tag: "path",
					d: "M15 31H35V49H15"
				},
				{
					tag: "path",
					d: "M19 37H31M19 41H27"
				},
				{
					tag: "circle",
					cx: 25,
					cy: 45,
					r: 1.8
				},
				{
					tag: "path",
					d: "M46 25H64L62.5 36C61.8 42.2 58.6 46 55 46C51.4 46 48.2 42.2 47.5 36L46 25Z"
				},
				{
					tag: "path",
					d: "M47.8 34.5C51.2 33.2 58.8 36 62.2 34.5"
				},
				{
					tag: "line",
					x1: 55,
					y1: 46,
					x2: 55,
					y2: 61
				},
				{
					tag: "path",
					d: "M47.5 61.5H62.5"
				}
			]
		},
		pastaFork: {
			viewBox: "0 0 84 68",
			strokeWidth: 1.2,
			primitives: [
				{
					tag: "path",
					d: "M10 43C10 53 24 60 42 60C60 60 74 53 74 43"
				},
				{
					tag: "path",
					d: "M14 40C14 33 26.5 28 42 28C57.5 28 70 33 70 40C70 47 57.5 52 42 52C26.5 52 14 47 14 40Z"
				},
				{
					tag: "path",
					d: "M22 41C25 36.5 33 34.5 42 35C51 35.5 58 37.5 61 42"
				},
				{
					tag: "path",
					d: "M25 44.5C30 41 37 40 44 41C50 42 55 43.5 58 45.5"
				},
				{
					tag: "path",
					d: "M32 37C35 32 45 31.5 49 36.5C52 40 46 44 39 43.5C33 43 30 39.5 32 37Z"
				},
				{
					tag: "line",
					x1: 59,
					y1: 8,
					x2: 43,
					y2: 33
				},
				{
					tag: "line",
					x1: 55.5,
					y1: 6.5,
					x2: 40.5,
					y2: 30.5
				},
				{
					tag: "line",
					x1: 62.5,
					y1: 9.5,
					x2: 46,
					y2: 34.5
				},
				{
					tag: "path",
					d: "M59 8C60.5 5.5 64 5 66 7L57 21"
				},
				{
					tag: "path",
					d: "M38.5 34.5C41 32 45.5 32.5 47.5 35.5"
				}
			]
		},
		steakBoard: {
			viewBox: "0 0 84 64",
			strokeWidth: 1.2,
			primitives: [
				{
					tag: "path",
					d: "M12 18C12 14.7 14.7 12 18 12H62C65.3 12 68 14.7 68 18V46C68 49.3 65.3 52 62 52H18C14.7 52 12 49.3 12 46V18Z"
				},
				{
					tag: "path",
					d: "M68 28H74C76.2 28 78 29.8 78 32C78 34.2 76.2 36 74 36H68"
				},
				{
					tag: "path",
					d: "M21 31C21 23.5 28 19 39 19C49.5 19 56 23 56 30.5C56 38.5 48.5 44 37.5 44C27 44 21 38.5 21 31Z"
				},
				{
					tag: "line",
					x1: 27,
					y1: 26,
					x2: 37,
					y2: 38
				},
				{
					tag: "line",
					x1: 35,
					y1: 24,
					x2: 45,
					y2: 37
				},
				{
					tag: "line",
					x1: 43,
					y1: 24,
					x2: 51,
					y2: 34
				},
				{
					tag: "path",
					d: "M56 39L64 46M59 42L62 39M61 44L58 47"
				}
			]
		},
		cocktailCitrus: {
			viewBox: "0 0 72 68",
			strokeWidth: 1.2,
			primitives: [
				{
					tag: "path",
					d: "M17 20H49L33 41L17 20Z"
				},
				{
					tag: "line",
					x1: 33,
					y1: 41,
					x2: 33,
					y2: 59
				},
				{
					tag: "path",
					d: "M24 59H42"
				},
				{
					tag: "path",
					d: "M23 27.5C27 26.5 39 29 43 27.5"
				},
				{
					tag: "circle",
					cx: 50,
					cy: 19,
					r: 8.5
				},
				{
					tag: "line",
					x1: 44,
					y1: 13,
					x2: 56,
					y2: 25
				},
				{
					tag: "line",
					x1: 56,
					y1: 13,
					x2: 44,
					y2: 25
				},
				{
					tag: "path",
					d: "M31 27L38 9H44"
				}
			]
		},
		sushiPlatter: {
			viewBox: "0 0 84 64",
			strokeWidth: 1.2,
			primitives: [
				{
					tag: "path",
					d: "M12 24H62V48H12V24Z"
				},
				{
					tag: "line",
					x1: 20,
					y1: 48,
					x2: 20,
					y2: 54
				},
				{
					tag: "line",
					x1: 54,
					y1: 48,
					x2: 54,
					y2: 54
				},
				{
					tag: "path",
					d: "M18 35C18 31 22 29 27 29C32 29 36 31 36 35V41H18V35Z"
				},
				{
					tag: "path",
					d: "M18 36C23 34 31 34 36 36"
				},
				{
					tag: "circle",
					cx: 49,
					cy: 36,
					r: 6.5
				},
				{
					tag: "circle",
					cx: 49,
					cy: 36,
					r: 2.3
				},
				{
					tag: "line",
					x1: 38,
					y1: 21,
					x2: 74,
					y2: 9
				},
				{
					tag: "line",
					x1: 41,
					y1: 25,
					x2: 76,
					y2: 16
				}
			]
		},
		coffeeSet: {
			viewBox: "0 0 76 64",
			strokeWidth: 1.2,
			primitives: [
				{
					tag: "path",
					d: "M18 26H48V38C48 44.6 42.6 50 36 50H30C23.4 50 18 44.6 18 38V26Z"
				},
				{
					tag: "path",
					d: "M48 29H52.5C55.5 29 57.5 31.2 57.5 34.2C57.5 37.2 55.5 39.5 52.5 39.5H48"
				},
				{
					tag: "path",
					d: "M12 53C18 56 48 56 54 53"
				},
				{
					tag: "path",
					d: "M26 21C24 16 29 13 27 8"
				},
				{
					tag: "path",
					d: "M36 20C34 15 39 12 37 7"
				},
				{
					tag: "circle",
					cx: 63,
					cy: 46,
					r: 4.5
				},
				{
					tag: "path",
					d: "M61 42.5C63 44.5 63 47.5 61 49.5"
				}
			]
		},
		crescentMoon: {
			viewBox: "0 0 44 44",
			strokeWidth: 1.35,
			primitives: [{
				tag: "path",
				d: "M27 8C19 9 13 15.5 13 23.5C13 31.5 19.5 37.5 27.5 37.5C30.8 37.5 33.8 36.4 36.2 34.4C29.5 34.8 23.8 29.8 23.8 22.8C23.8 16.5 27.8 11.4 33.4 9.5C31.4 8.5 29.2 8 27 8Z"
			}, {
				tag: "path",
				d: "M32 14L33.2 17.5L36.8 18.6L33.2 19.7L32 23.2L30.8 19.7L27.2 18.6L30.8 17.5Z"
			}]
		},
		spice: {
			viewBox: "0 0 44 44",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M22 6L24.8 15.2L34 14L27.5 20.8L35 27L25.5 26.8L22 36L18.5 26.8L9 27L16.5 20.8L10 14L19.2 15.2Z"
				},
				{
					tag: "circle",
					cx: 22,
					cy: 20.5,
					r: 2.2
				},
				{
					tag: "circle",
					cx: 10,
					cy: 34,
					r: 1.8
				},
				{
					tag: "circle",
					cx: 35,
					cy: 35,
					r: 1.5
				}
			]
		},
		olive: {
			viewBox: "0 0 46 44",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M8 34C16 28 26 20 38 10"
				},
				{
					tag: "path",
					d: "M15 28C11 22 14 15 20 17C20 23 18 27 15 28Z"
				},
				{
					tag: "path",
					d: "M25 20C24 13 28 9 34 11C33 17 29 20 25 20Z"
				},
				{
					tag: "circle",
					cx: 23,
					cy: 27,
					r: 3.4
				},
				{
					tag: "circle",
					cx: 33,
					cy: 21,
					r: 3
				}
			]
		},
		citrus: {
			viewBox: "0 0 44 44",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "circle",
					cx: 22,
					cy: 22,
					r: 15
				},
				{
					tag: "circle",
					cx: 22,
					cy: 22,
					r: 11.5
				},
				{
					tag: "line",
					x1: 22,
					y1: 10.5,
					x2: 22,
					y2: 33.5
				},
				{
					tag: "line",
					x1: 10.5,
					y1: 22,
					x2: 33.5,
					y2: 22
				},
				{
					tag: "line",
					x1: 14,
					y1: 14,
					x2: 30,
					y2: 30
				},
				{
					tag: "line",
					x1: 30,
					y1: 14,
					x2: 14,
					y2: 30
				}
			]
		},
		chili: {
			viewBox: "0 0 44 44",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M28 8C30 10 32 10 34 9"
				},
				{
					tag: "path",
					d: "M27 12C20 13 13 20 10 30C9 33.5 11.5 36 15 34.5C23 31 30 23 31 15C31.2 13.2 29.4 11.7 27 12Z"
				},
				{
					tag: "path",
					d: "M25 16C22 19 18 24 15 29"
				}
			]
		},
		skewer: {
			viewBox: "0 0 56 44",
			strokeWidth: 1.3,
			primitives: [
				{
					tag: "line",
					x1: 7,
					y1: 37,
					x2: 49,
					y2: 7
				},
				{
					tag: "path",
					d: "M15 25C13 23 14 19 17 18C20 17 23 19 23 22C23 25 18 27 15 25Z"
				},
				{
					tag: "path",
					d: "M25 18C23 16 24 12 27 11C30 10 33 12 33 15C33 18 28 20 25 18Z"
				},
				{
					tag: "path",
					d: "M34 12C32 10 33 6 36 5C39 4 42 6 42 9C42 12 37 14 34 12Z"
				},
				{
					tag: "path",
					d: "M13 33L9 35"
				}
			]
		},
		teapot: {
			viewBox: "0 0 72 64",
			strokeWidth: 1.25,
			primitives: [
				{
					tag: "path",
					d: "M22 28C20 21 26 16 34 16C42 16 48 21 46 28L49 46C49 49.5 46 52 42 52H26C22 52 19 49.5 19 46L22 28Z"
				},
				{
					tag: "path",
					d: "M28 16C29 12 31 10 34 10C37 10 39 12 40 16"
				},
				{
					tag: "circle",
					cx: 34,
					cy: 8,
					r: 2
				},
				{
					tag: "path",
					d: "M46 29C53 26 57 20 56 15"
				},
				{
					tag: "path",
					d: "M20 29C13 29 10 34 11 39C12 43 16 45 19 44"
				},
				{
					tag: "path",
					d: "M24 55H44"
				}
			]
		},
		sparkle: {
			viewBox: "0 0 40 40",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M18 6L20.5 15.5L30 18L20.5 20.5L18 30L15.5 20.5L6 18L15.5 15.5Z"
				},
				{
					tag: "path",
					d: "M31 7L32 10L35 11L32 12L31 15L30 12L27 11L30 10Z"
				},
				{
					tag: "circle",
					cx: 10,
					cy: 31,
					r: 1.6
				}
			]
		},
		hanger: {
			viewBox: "0 0 48 40",
			strokeWidth: 1.35,
			primitives: [{
				tag: "path",
				d: "M24 14C24 11 21.5 9 24 7C26.5 5 29 7.5 27.5 10L24 14Z"
			}, {
				tag: "path",
				d: "M24 14L6 27C4.8 27.8 5.4 30 7 30H41C42.6 30 43.2 27.8 42 27L24 14Z"
			}]
		},
		tshirt: {
			viewBox: "0 0 48 44",
			strokeWidth: 1.35,
			primitives: [{
				tag: "path",
				d: "M16 8C18 11 30 11 32 8L41 14L37 22L33 20V37H15V20L11 22L7 14L16 8Z"
			}, {
				tag: "path",
				d: "M19 8.5C21 12 27 12 29 8.5"
			}]
		},
		dress: {
			viewBox: "0 0 44 48",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M17 7L19 15H25L27 7"
				},
				{
					tag: "path",
					d: "M16 15L14 21H30L28 15"
				},
				{
					tag: "path",
					d: "M14 21L8 41H36L30 21"
				},
				{
					tag: "line",
					x1: 15,
					y1: 21,
					x2: 29,
					y2: 21
				}
			]
		},
		handbag: {
			viewBox: "0 0 44 44",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M16 16V12C16 8.7 18.7 6 22 6C25.3 6 28 8.7 28 12V16"
				},
				{
					tag: "path",
					d: "M9 16H35L37 37H7L9 16Z"
				},
				{
					tag: "circle",
					cx: 22,
					cy: 23,
					r: 2
				}
			]
		},
		sneaker: {
			viewBox: "0 0 52 36",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M7 24L11 11L17 15C21 15 25 12 28 10L34 18C39 19 45 20 45 25V28H7V24Z"
				},
				{
					tag: "line",
					x1: 7,
					y1: 24.5,
					x2: 45,
					y2: 24.5
				},
				{
					tag: "line",
					x1: 23,
					y1: 14,
					x2: 26,
					y2: 16.5
				},
				{
					tag: "line",
					x1: 27,
					y1: 12.5,
					x2: 30,
					y2: 15
				}
			]
		},
		glasses: {
			viewBox: "0 0 52 32",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M6 14H22L20 24C19.5 26 17.5 27 14 27C10 27 7 25 6.5 21L6 14Z"
				},
				{
					tag: "path",
					d: "M30 14H46L45.5 21C45 25 42 27 38 27C34.5 27 32.5 26 32 24L30 14Z"
				},
				{
					tag: "path",
					d: "M22 15C24 13.5 28 13.5 30 15"
				},
				{
					tag: "path",
					d: "M6 14L12 7M46 14L40 7"
				}
			]
		},
		cap: {
			viewBox: "0 0 48 36",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M9 22C9 13 15.5 7 24 7C32.5 7 39 13 39 22H9Z"
				},
				{
					tag: "path",
					d: "M39 22L45 24C43 26.5 36 27 28 26H9"
				},
				{
					tag: "path",
					d: "M24 7C21 12 20 17 20 22"
				},
				{
					tag: "circle",
					cx: 24,
					cy: 6,
					r: 1.4
				}
			]
		},
		ring: {
			viewBox: "0 0 44 44",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "circle",
					cx: 22,
					cy: 26,
					r: 11
				},
				{
					tag: "circle",
					cx: 22,
					cy: 26,
					r: 7.5
				},
				{
					tag: "path",
					d: "M17 14L20 9H24L27 14L22 18L17 14Z"
				}
			]
		},
		diamond: {
			viewBox: "0 0 48 42",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M13 9H35L42 18L24 36L6 18L13 9Z"
				},
				{
					tag: "line",
					x1: 6,
					y1: 18,
					x2: 42,
					y2: 18
				},
				{
					tag: "path",
					d: "M13 9L18 18L24 36L30 18L35 9"
				},
				{
					tag: "path",
					d: "M18 18L24 9L30 18"
				}
			]
		},
		necklace: {
			viewBox: "0 0 44 44",
			strokeWidth: 1.35,
			primitives: [{
				tag: "path",
				d: "M10 8C10 19 15.5 27 22 27C28.5 27 34 19 34 8"
			}, {
				tag: "path",
				d: "M22 27L26 32L22 38L18 32L22 27Z"
			}]
		},
		earring: {
			viewBox: "0 0 44 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M14 9C14 6.8 15.8 5 18 5C20.2 5 22 6.8 22 9V12"
				},
				{
					tag: "line",
					x1: 14,
					y1: 9,
					x2: 14,
					y2: 17
				},
				{
					tag: "circle",
					cx: 14,
					cy: 23,
					r: 6
				},
				{
					tag: "path",
					d: "M12 21C12.5 20 13.5 19.5 14.5 19.7"
				},
				{
					tag: "path",
					d: "M30 14C30 11.8 31.8 10 34 10C36.2 10 38 11.8 38 14V17"
				},
				{
					tag: "line",
					x1: 30,
					y1: 14,
					x2: 30,
					y2: 22
				},
				{
					tag: "circle",
					cx: 30,
					cy: 28,
					r: 6
				},
				{
					tag: "path",
					d: "M28 26C28.5 25 29.5 24.5 30.5 24.7"
				}
			]
		},
		bracelet: {
			viewBox: "0 0 48 36",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M7 18C7 11.5 14.5 7 24 7C33.5 7 41 11.5 41 18C41 24.5 33.5 29 24 29C14.5 29 7 24.5 7 18Z"
				},
				{
					tag: "path",
					d: "M11 18C11 13.8 16.8 10.5 24 10.5C31.2 10.5 37 13.8 37 18C37 22.2 31.2 25.5 24 25.5C16.8 25.5 11 22.2 11 18Z"
				},
				{
					tag: "circle",
					cx: 24,
					cy: 29,
					r: 2.3
				}
			]
		},
		pearl: {
			viewBox: "0 0 44 44",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "circle",
					cx: 22,
					cy: 23,
					r: 8.5
				},
				{
					tag: "path",
					d: "M18.5 19.5C19.5 17.8 21.5 17 23.5 17.3"
				},
				{
					tag: "path",
					d: "M8 27C10 34 15.5 37 22 37C28.5 37 34 34 36 27"
				},
				{
					tag: "path",
					d: "M22 7L23.3 10.5L26.8 11.8L23.3 13.1L22 16.6L20.7 13.1L17.2 11.8L20.7 10.5Z"
				}
			]
		},
		watch: {
			viewBox: "0 0 40 48",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M15 6H25V13H15V6Z"
				},
				{
					tag: "path",
					d: "M15 35H25V42H15V35Z"
				},
				{
					tag: "circle",
					cx: 20,
					cy: 24,
					r: 10
				},
				{
					tag: "line",
					x1: 20,
					y1: 24,
					x2: 20,
					y2: 18
				},
				{
					tag: "line",
					x1: 20,
					y1: 24,
					x2: 24.5,
					y2: 26
				},
				{
					tag: "line",
					x1: 30,
					y1: 24,
					x2: 32.5,
					y2: 24
				}
			]
		},
		paw: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "circle",
					cx: 11.5,
					cy: 19,
					r: 3.6
				},
				{
					tag: "circle",
					cx: 19,
					cy: 11.5,
					r: 3.8
				},
				{
					tag: "circle",
					cx: 29,
					cy: 11.5,
					r: 3.8
				},
				{
					tag: "circle",
					cx: 36.5,
					cy: 19,
					r: 3.6
				},
				{
					tag: "path",
					d: "M14 31C14 25.5 18.5 22 24 22C29.5 22 34 25.5 34 31C34 36.2 30.8 39 27.2 38.2C25.9 37.9 25 37 24 37C23 37 22.1 37.9 20.8 38.2C17.2 39 14 36.2 14 31Z"
				}
			]
		},
		dog: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M29 10C32.5 10 35 12.2 35.8 14.2L40.5 15.2C41.4 15.4 41.8 16.5 41.2 17.3L39.6 19.2C38.4 20.4 36.5 20.5 34.8 20.2L33.5 24.5C34.2 28.5 34.2 34 33.8 40H37.2"
				},
				{
					tag: "path",
					d: "M29 10C25 10 22.5 12.8 22 16.8C20 19.5 16.8 23.2 15.8 29.2C14.8 34.5 17.8 40 24.2 40H33.8"
				},
				{
					tag: "path",
					d: "M26 12.2C24 14.2 23.5 18.5 25.8 20.2C27.5 21.4 29 19.2 28.5 16.2"
				},
				{
					tag: "path",
					d: "M22 40C20 35.5 21.5 31.2 26.2 31.2"
				},
				{
					tag: "path",
					d: "M16 33.5C11.2 33 8.2 29.5 9.2 24.8"
				},
				{
					tag: "circle",
					cx: 34.2,
					cy: 14.4,
					r: 1
				},
				{
					tag: "circle",
					cx: 40.3,
					cy: 16.2,
					r: 1.1
				}
			]
		},
		cat: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M21 13L22.2 7.5L26.8 11.4H31.2L35.8 7.5L37 13C38.6 15.2 38.2 18.8 35.4 20.4C35.2 23.5 33.8 27 33.8 31.5V40H23.2C20.2 40 18.5 37.5 19.2 33.5C20 28.5 21.8 24.5 23.2 20.6C20 19 19.5 15.4 21 13Z"
				},
				{
					tag: "path",
					d: "M19.4 37.5C12.8 38.8 8.2 35.8 8.5 29.5C8.8 24.2 13 22.8 13.8 18.5C14.3 15.8 12.2 13.8 9.8 14.5"
				},
				{
					tag: "path",
					d: "M28.2 28.5V40"
				},
				{
					tag: "circle",
					cx: 26.8,
					cy: 15.8,
					r: 1
				},
				{
					tag: "circle",
					cx: 32.8,
					cy: 15.8,
					r: 1
				},
				{
					tag: "path",
					d: "M29 18L29.8 18.8L30.6 18"
				}
			]
		},
		petFish: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M16 26C21 17 31 17 36.5 25C39.8 21.8 42.5 20.5 44 20.5C43 24 43 28 44 31.5C42.5 31.5 39.8 30.2 36.5 27C31 35 21 35 16 26Z"
				},
				{
					tag: "path",
					d: "M24 19.5C26.5 15.5 30.5 15.2 32.5 18.8"
				},
				{
					tag: "path",
					d: "M24.8 21.8C26.2 24.2 26.2 27.8 24.8 30.2"
				},
				{
					tag: "circle",
					cx: 20.8,
					cy: 24.8,
					r: 1.3
				},
				{
					tag: "circle",
					cx: 11.5,
					cy: 20.5,
					r: 2.2
				},
				{
					tag: "circle",
					cx: 7.5,
					cy: 14.2,
					r: 2.8
				},
				{
					tag: "circle",
					cx: 12.2,
					cy: 9.2,
					r: 1.6
				}
			]
		},
		boneBiscuit: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M11.5 24C8.8 24 6.5 21.8 6.5 19.2C6.5 16.5 8.8 14.3 11.5 14.3C13.9 14.3 15.8 15.9 16.2 18.2H31.8C32.2 15.9 34.1 14.3 36.5 14.3C39.2 14.3 41.5 16.5 41.5 19.2C41.5 21.8 39.2 24 36.5 24C39.2 24 41.5 26.2 41.5 28.8C41.5 31.5 39.2 33.7 36.5 33.7C34.1 33.7 32.2 32.1 31.8 29.8H16.2C15.8 32.1 13.9 33.7 11.5 33.7C8.8 33.7 6.5 31.5 6.5 28.8C6.5 26.2 8.8 24 11.5 24Z"
				},
				{
					tag: "circle",
					cx: 20,
					cy: 23.5,
					r: .9
				},
				{
					tag: "circle",
					cx: 24.5,
					cy: 25.5,
					r: .9
				},
				{
					tag: "circle",
					cx: 28.2,
					cy: 22.8,
					r: .9
				}
			]
		},
		fishBiscuit: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M8 24C13.5 14.5 25.5 14 33.5 22.5C36.8 19.2 39.6 18 41.5 18C40.5 22 40.5 26 41.5 30C39.6 30 36.8 28.8 33.5 25.5C25.5 34 13.5 33.5 8 24Z"
				},
				{
					tag: "circle",
					cx: 15.5,
					cy: 22.5,
					r: 1.4
				},
				{
					tag: "circle",
					cx: 21.8,
					cy: 25.2,
					r: .9
				},
				{
					tag: "circle",
					cx: 25.8,
					cy: 22,
					r: .9
				},
				{
					tag: "circle",
					cx: 29,
					cy: 25.6,
					r: .9
				}
			]
		},
		lipstick: {
			viewBox: "0 0 40 48",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M14 25H26V41H14V25Z"
				},
				{
					tag: "path",
					d: "M15.5 18H24.5V25H15.5V18Z"
				},
				{
					tag: "path",
					d: "M16.5 18V10L23.5 7V18"
				}
			]
		},
		perfume: {
			viewBox: "0 0 44 48",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M17 7H27V13H17V7Z"
				},
				{
					tag: "path",
					d: "M19 13H25V17H19V13Z"
				},
				{
					tag: "path",
					d: "M11 19C11 17.9 11.9 17 13 17H31C32.1 17 33 17.9 33 19V39C33 40.7 31.7 42 30 42H14C12.3 42 11 40.7 11 39V19Z"
				},
				{
					tag: "path",
					d: "M15 23H29V35H15V23Z"
				}
			]
		},
		serum: {
			viewBox: "0 0 40 48",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M17 6C17 4.9 18.3 4 20 4C21.7 4 23 4.9 23 6V12H17V6Z"
				},
				{
					tag: "path",
					d: "M15 12H25V17H15V12Z"
				},
				{
					tag: "path",
					d: "M12 20L15 17H25L28 20V40C28 41.7 26.7 43 25 43H15C13.3 43 12 41.7 12 40V20Z"
				},
				{
					tag: "path",
					d: "M20 25C20 25 24 30 24 33A4 4 0 1 1 16 33C16 30 20 25 20 25Z"
				}
			]
		},
		brush: {
			viewBox: "0 0 40 48",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M17 24H23L22 43H18L17 24Z"
				},
				{
					tag: "path",
					d: "M16 19H24V24H16V19Z"
				},
				{
					tag: "path",
					d: "M16 19C12 16 12 10 15 6C18 4.5 22 4.5 25 6C28 10 28 16 24 19"
				},
				{
					tag: "line",
					x1: 19,
					y1: 11,
					x2: 19,
					y2: 19
				},
				{
					tag: "line",
					x1: 22,
					y1: 10,
					x2: 22,
					y2: 19
				}
			]
		},
		nailPolish: {
			viewBox: "0 0 40 48",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "path",
					d: "M16 6H24L23 18H17L16 6Z"
				},
				{
					tag: "path",
					d: "M11 22C11 19.8 12.8 18 15 18H25C27.2 18 29 19.8 29 22V39C29 41.2 27.2 43 25 43H15C12.8 43 11 41.2 11 39V22Z"
				},
				{
					tag: "path",
					d: "M14 29C17 27 23 31 26 29"
				}
			]
		},
		drop: {
			viewBox: "0 0 40 46",
			strokeWidth: 1.35,
			primitives: [{
				tag: "path",
				d: "M20 6C20 6 31 19 31 27A11 11 0 1 1 9 27C9 19 20 6 20 6Z"
			}, {
				tag: "path",
				d: "M15 27C15 30.5 17 33 20 33.5"
			}]
		},
		mirror: {
			viewBox: "0 0 42 48",
			strokeWidth: 1.35,
			primitives: [
				{
					tag: "circle",
					cx: 21,
					cy: 18,
					r: 12
				},
				{
					tag: "circle",
					cx: 21,
					cy: 18,
					r: 9
				},
				{
					tag: "path",
					d: "M18.5 30H23.5L22.5 44H19.5L18.5 30Z"
				},
				{
					tag: "line",
					x1: 17,
					y1: 14,
					x2: 22,
					y2: 19
				}
			]
		},
		nigiri: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M9 28C9 33.5 15 36 24 36C33 36 39 33.5 39 28C39 26 37.5 24 35.5 23.2H12.5C10.5 24 9 26 9 28Z"
				},
				{
					tag: "path",
					d: "M7 22.5C9 15 16 12 24 12C32 12 39 15 41 22.5C41.6 24.8 39.2 26.8 36 26.5C32.5 26 28 24.5 24 24.5C20 24.5 15.5 26 12 26.5C8.8 26.8 6.4 24.8 7 22.5Z"
				},
				{
					tag: "path",
					d: "M15 15.5C17 18.5 18 21.5 18 24.8"
				},
				{
					tag: "path",
					d: "M22 12.6C23.6 16 24.4 19.6 24.4 24.2"
				},
				{
					tag: "path",
					d: "M29.5 13.5C30.8 17 31.6 20.5 31.5 25"
				}
			]
		},
		ramenBowl: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M7 23H41C41 32 34 38 24 38C14 38 7 32 7 23Z"
				},
				{
					tag: "line",
					x1: 16,
					y1: 38,
					x2: 32,
					y2: 38
				},
				{
					tag: "path",
					d: "M17 38V41H31V38"
				},
				{
					tag: "path",
					d: "M11 23C13 19.5 17 19.5 19 22.5C21 19 25 19 27 22.5C29 19.5 33 19.5 35 22.5"
				},
				{
					tag: "line",
					x1: 20,
					y1: 17,
					x2: 42,
					y2: 8
				},
				{
					tag: "line",
					x1: 24,
					y1: 19,
					x2: 44,
					y2: 12
				},
				{
					tag: "path",
					d: "M14 14C12.5 12 15.5 10 14 7.5"
				},
				{
					tag: "path",
					d: "M20 13C18.5 11 21.5 9 20 6.5"
				}
			]
		},
		onigiri: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M24 9C27.5 9 39 27 40 33.5C40.6 37.2 37.5 39.5 33.5 39.5H14.5C10.5 39.5 7.4 37.2 8 33.5C9 27 20.5 9 24 9Z"
				},
				{
					tag: "path",
					d: "M17 39.5V29.5C17 28.4 17.9 27.5 19 27.5H29C30.1 27.5 31 28.4 31 29.5V39.5"
				},
				{
					tag: "circle",
					cx: 20.5,
					cy: 19.5,
					r: .9
				},
				{
					tag: "circle",
					cx: 26.8,
					cy: 21.2,
					r: .9
				},
				{
					tag: "circle",
					cx: 24,
					cy: 16.5,
					r: .9
				}
			]
		},
		tempuraShrimp: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M14 33C11 29 10 21 15 15C20 9.5 29 9.5 34.5 14C37.5 16.5 37.5 20.5 34.5 22C31.5 23.5 28 21.5 26.5 19C24 18 21 20 20.5 23.5C20 27 22.5 30 26 30.5L22.5 37L17.5 34.5L14 39L14 33Z"
				},
				{
					tag: "path",
					d: "M15 21L18.5 23"
				},
				{
					tag: "path",
					d: "M18 15.5L21 18.5"
				},
				{
					tag: "path",
					d: "M24.5 12.2L26 16"
				},
				{
					tag: "circle",
					cx: 32.2,
					cy: 16.5,
					r: 1
				}
			]
		},
		sakeBottle18: {
			viewBox: "0 0 50 50",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M14 11H22L20.5 17C20.5 19 27.5 22.5 27.5 30.5V39.5C27.5 41.2 26.2 42.5 24.5 42.5H11.5C9.8 42.5 8.5 41.2 8.5 39.5V30.5C8.5 22.5 15.5 19 15.5 17L14 11Z"
				},
				{
					tag: "path",
					d: "M11 31H25"
				},
				{
					tag: "path",
					d: "M31 35H41L39.5 42.5H32.5L31 35Z"
				},
				{
					tag: "circle",
					cx: 37,
					cy: 12,
					r: 9.5
				},
				{
					tag: "line",
					x1: 30.5,
					y1: 12,
					x2: 33.7,
					y2: 12
				},
				{
					tag: "line",
					x1: 32.1,
					y1: 10.4,
					x2: 32.1,
					y2: 13.6
				},
				{
					tag: "line",
					x1: 36.2,
					y1: 9.2,
					x2: 36.2,
					y2: 14.8
				},
				{
					tag: "line",
					x1: 35.1,
					y1: 10.1,
					x2: 36.2,
					y2: 9.2
				},
				{
					tag: "circle",
					cx: 40.4,
					cy: 10.5,
					r: 1.5
				},
				{
					tag: "circle",
					cx: 40.4,
					cy: 13.5,
					r: 1.65
				}
			]
		},
		feijoadaPot: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M11 23H37C37 33 32 39 24 39C16 39 11 33 11 23Z"
				},
				{
					tag: "path",
					d: "M11 25H8C6.5 25 6.5 28.5 8 28.5H11.5"
				},
				{
					tag: "path",
					d: "M37 25H40C41.5 25 41.5 28.5 40 28.5H36.5"
				},
				{
					tag: "path",
					d: "M9 23C10 19.5 38 19.5 39 23"
				},
				{
					tag: "circle",
					cx: 20,
					cy: 20.5,
					r: 1.6
				},
				{
					tag: "circle",
					cx: 27,
					cy: 20.8,
					r: 1.6
				},
				{
					tag: "path",
					d: "M18 14.5C16.5 12 19.5 10 18 7.5"
				},
				{
					tag: "path",
					d: "M24 14C22.5 11.5 25.5 9.5 24 7"
				},
				{
					tag: "path",
					d: "M30 14.5C28.5 12 31.5 10 30 7.5"
				}
			]
		},
		paoDeQueijo: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M9 32C9 21 15 14 24 14C33 14 39 21 39 32C39 35.5 35.5 37 24 37C12.5 37 9 35.5 9 32Z"
				},
				{
					tag: "path",
					d: "M15 26C19 23.5 22 26.5 26 23.5"
				},
				{
					tag: "path",
					d: "M25 27.5C28.5 26.5 31 28.5 34 26.5"
				},
				{
					tag: "circle",
					cx: 19,
					cy: 20,
					r: 1.2
				},
				{
					tag: "circle",
					cx: 29,
					cy: 20.5,
					r: 1
				},
				{
					tag: "circle",
					cx: 23.5,
					cy: 31.5,
					r: 1.1
				}
			]
		},
		coxinha: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M24 8C26.5 15 36.5 22 36.5 30.5C36.5 37 31 41 24 41C17 41 11.5 37 11.5 30.5C11.5 22 21.5 15 24 8Z"
				},
				{
					tag: "path",
					d: "M18.5 31C19 34 21.2 35.8 24 36"
				},
				{
					tag: "circle",
					cx: 27.5,
					cy: 26,
					r: 1
				},
				{
					tag: "circle",
					cx: 29.5,
					cy: 31.5,
					r: .9
				},
				{
					tag: "circle",
					cx: 21.5,
					cy: 24,
					r: .8
				}
			]
		},
		brigadeiro: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M14 27C14 20.5 18.5 15.5 24 15.5C29.5 15.5 34 20.5 34 27"
				},
				{
					tag: "path",
					d: "M11.5 27H36.5L33 40H15L11.5 27Z"
				},
				{
					tag: "line",
					x1: 18,
					y1: 27,
					x2: 20,
					y2: 40
				},
				{
					tag: "line",
					x1: 24,
					y1: 27,
					x2: 24,
					y2: 40
				},
				{
					tag: "line",
					x1: 30,
					y1: 27,
					x2: 28,
					y2: 40
				},
				{
					tag: "line",
					x1: 20,
					y1: 21,
					x2: 22.5,
					y2: 19.5
				},
				{
					tag: "line",
					x1: 25.5,
					y1: 22.5,
					x2: 28.5,
					y2: 21
				},
				{
					tag: "line",
					x1: 23,
					y1: 17.5,
					x2: 25,
					y2: 18.5
				}
			]
		},
		caipirinha18: {
			viewBox: "0 0 50 50",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M10 18H29L26.5 42H12.5L10 18Z"
				},
				{
					tag: "line",
					x1: 11.2,
					y1: 24,
					x2: 27.8,
					y2: 24
				},
				{
					tag: "path",
					d: "M14 28H19V33H14V28Z"
				},
				{
					tag: "path",
					d: "M20 33H25V38H20V33Z"
				},
				{
					tag: "path",
					d: "M12.5 18C10 14.5 12 10 16.5 10C18.8 10 20.5 11.5 21 13.5"
				},
				{
					tag: "line",
					x1: 21,
					y1: 24,
					x2: 26,
					y2: 9
				},
				{
					tag: "circle",
					cx: 37,
					cy: 12,
					r: 9.5
				},
				{
					tag: "line",
					x1: 30.5,
					y1: 12,
					x2: 33.7,
					y2: 12
				},
				{
					tag: "line",
					x1: 32.1,
					y1: 10.4,
					x2: 32.1,
					y2: 13.6
				},
				{
					tag: "line",
					x1: 36.2,
					y1: 9.2,
					x2: 36.2,
					y2: 14.8
				},
				{
					tag: "line",
					x1: 35.1,
					y1: 10.1,
					x2: 36.2,
					y2: 9.2
				},
				{
					tag: "circle",
					cx: 40.4,
					cy: 10.5,
					r: 1.5
				},
				{
					tag: "circle",
					cx: 40.4,
					cy: 13.5,
					r: 1.65
				}
			]
		},
		shawarmaSkewer: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "line",
					x1: 24,
					y1: 5,
					x2: 24,
					y2: 43
				},
				{
					tag: "line",
					x1: 15,
					y1: 42,
					x2: 33,
					y2: 42
				},
				{
					tag: "path",
					d: "M12 14C16 11.5 32 11.5 36 14L31 35C27.5 37 20.5 37 17 35L12 14Z"
				},
				{
					tag: "path",
					d: "M14 20C19 22 29 22 34 20"
				},
				{
					tag: "path",
					d: "M15.5 26C20 27.8 28 27.8 32.5 26"
				},
				{
					tag: "path",
					d: "M17 31.5C21 33 27 33 31 31.5"
				}
			]
		},
		hummusBowl: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M7 24H41C41 33.5 33.5 39 24 39C14.5 39 7 33.5 7 24Z"
				},
				{
					tag: "path",
					d: "M10 24C14 19 34 19 38 24"
				},
				{
					tag: "circle",
					cx: 20.5,
					cy: 20,
					r: 2.1
				},
				{
					tag: "circle",
					cx: 26.5,
					cy: 19.5,
					r: 2.1
				},
				{
					tag: "circle",
					cx: 23.5,
					cy: 16.2,
					r: 2
				},
				{
					tag: "path",
					d: "M15 29C20 31.5 28 31.5 33 29"
				}
			]
		},
		esfiha: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M24 9L40 36.5H8L24 9Z"
				},
				{
					tag: "path",
					d: "M24 16L33.5 32.5H14.5L24 16Z"
				},
				{
					tag: "circle",
					cx: 24,
					cy: 25,
					r: 1.2
				},
				{
					tag: "circle",
					cx: 20.5,
					cy: 29,
					r: 1.1
				},
				{
					tag: "circle",
					cx: 27.5,
					cy: 29,
					r: 1.1
				}
			]
		},
		baklava: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M24 10L41 19L24 28L7 19L24 10Z"
				},
				{
					tag: "path",
					d: "M7 19V30L24 39L41 30V19"
				},
				{
					tag: "line",
					x1: 24,
					y1: 28,
					x2: 24,
					y2: 39
				},
				{
					tag: "path",
					d: "M7 24.5L24 33.5L41 24.5"
				},
				{
					tag: "circle",
					cx: 24,
					cy: 18.5,
					r: 1.4
				},
				{
					tag: "circle",
					cx: 19.5,
					cy: 19.5,
					r: .9
				},
				{
					tag: "circle",
					cx: 28.5,
					cy: 19.5,
					r: .9
				}
			]
		},
		arabicCoffeePot: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M20 13C20 10 22.5 8 24 6.5C25.5 8 28 10 28 13"
				},
				{
					tag: "path",
					d: "M18 13H30L28 21C32.5 23.5 34.5 28 33.5 33.5C32.8 37.5 29.5 40 24 40C18.5 40 15.2 37.5 14.5 33.5C13.5 28 15.5 23.5 20 21L18 13Z"
				},
				{
					tag: "path",
					d: "M15.5 28C11.5 25.5 8 21 6.5 15.5C9.5 18 13.5 19.5 18.2 20.5"
				},
				{
					tag: "path",
					d: "M29.5 16C36 15.5 40 20 39 27C38.5 30.5 36.5 32.5 33.5 33"
				},
				{
					tag: "line",
					x1: 16.5,
					y1: 40,
					x2: 31.5,
					y2: 40
				}
			]
		},
		plateCutlery: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "circle",
					cx: 24,
					cy: 24,
					r: 12
				},
				{
					tag: "circle",
					cx: 24,
					cy: 24,
					r: 7.5
				},
				{
					tag: "line",
					x1: 6.5,
					y1: 11,
					x2: 6.5,
					y2: 37
				},
				{
					tag: "path",
					d: "M4.5 11V18C4.5 20 8.5 20 8.5 18V11"
				},
				{
					tag: "line",
					x1: 41.5,
					y1: 11,
					x2: 41.5,
					y2: 37
				},
				{
					tag: "path",
					d: "M41.5 11C43.5 13 43.5 20 41.5 22.5"
				}
			]
		},
		coffeeCup: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M11 21H33V29C33 34.5 28.5 38 22 38C15.5 38 11 34.5 11 29V21Z"
				},
				{
					tag: "path",
					d: "M33 23.5H36.5C39 23.5 40.5 25.2 40.5 27.5C40.5 29.8 39 31.5 36.5 31.5H32.5"
				},
				{
					tag: "line",
					x1: 8,
					y1: 41,
					x2: 36,
					y2: 41
				},
				{
					tag: "path",
					d: "M17.5 16C16 13.5 19 11.5 17.5 9"
				},
				{
					tag: "path",
					d: "M24.5 16C23 13.5 26 11.5 24.5 9"
				}
			]
		},
		wineGlass18: {
			viewBox: "0 0 50 50",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M11 10H26L25 20.5C24.5 25.5 21.8 28.5 18.5 28.5C15.2 28.5 12.5 25.5 12 20.5L11 10Z"
				},
				{
					tag: "path",
					d: "M12 19.5C14.5 18 22.5 21 25 19.5"
				},
				{
					tag: "line",
					x1: 18.5,
					y1: 28.5,
					x2: 18.5,
					y2: 41.5
				},
				{
					tag: "line",
					x1: 12,
					y1: 41.5,
					x2: 25,
					y2: 41.5
				},
				{
					tag: "circle",
					cx: 37,
					cy: 12,
					r: 9.5
				},
				{
					tag: "line",
					x1: 30.5,
					y1: 12,
					x2: 33.7,
					y2: 12
				},
				{
					tag: "line",
					x1: 32.1,
					y1: 10.4,
					x2: 32.1,
					y2: 13.6
				},
				{
					tag: "line",
					x1: 36.2,
					y1: 9.2,
					x2: 36.2,
					y2: 14.8
				},
				{
					tag: "line",
					x1: 35.1,
					y1: 10.1,
					x2: 36.2,
					y2: 9.2
				},
				{
					tag: "circle",
					cx: 40.4,
					cy: 10.5,
					r: 1.5
				},
				{
					tag: "circle",
					cx: 40.4,
					cy: 13.5,
					r: 1.65
				}
			]
		},
		cakeSlice: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M9 24L39 14V37H9V24Z"
				},
				{
					tag: "path",
					d: "M9 24H39"
				},
				{
					tag: "path",
					d: "M9 30.5H39"
				},
				{
					tag: "circle",
					cx: 29,
					cy: 12,
					r: 3.2
				},
				{
					tag: "path",
					d: "M29 8.8C29.5 6.5 31 5.5 33 5.5"
				}
			]
		},
		saladLeaves: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M24 40C16 32 16 17 24 8C32 17 32 32 24 40Z"
				},
				{
					tag: "line",
					x1: 24,
					y1: 13,
					x2: 24,
					y2: 40
				},
				{
					tag: "path",
					d: "M24 40C13 38 7 29 9 20C15 21 20.5 26 22.5 33"
				},
				{
					tag: "path",
					d: "M24 40C35 38 41 29 39 20C33 21 27.5 26 25.5 33"
				}
			]
		},
		fries: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M12 22H36L33 41H15L12 22Z"
				},
				{
					tag: "path",
					d: "M16 22C18 25.5 30 25.5 32 22"
				},
				{
					tag: "path",
					d: "M14 22L12.5 11H16.5L17.5 22"
				},
				{
					tag: "path",
					d: "M19 22L19.5 7.5H23.5L23 22"
				},
				{
					tag: "path",
					d: "M24.5 22L25.5 9.5H29.5L28 22"
				},
				{
					tag: "path",
					d: "M30 22L32 12H36L33.5 22"
				}
			]
		},
		beerMug18: {
			viewBox: "0 0 50 50",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M8 18H27V39.5C27 41.2 25.7 42.5 24 42.5H11C9.3 42.5 8 41.2 8 39.5V18Z"
				},
				{
					tag: "path",
					d: "M27 22.5H30.5C32.5 22.5 34 24 34 26V33C34 35 32.5 36.5 30.5 36.5H27"
				},
				{
					tag: "path",
					d: "M7 18C7 14 10 12 13 13C14.5 9.5 20.5 9.5 22 13C25.5 12 28 14 28 18"
				},
				{
					tag: "line",
					x1: 13.5,
					y1: 23,
					x2: 13.5,
					y2: 37.5
				},
				{
					tag: "line",
					x1: 18,
					y1: 23,
					x2: 18,
					y2: 37.5
				},
				{
					tag: "line",
					x1: 22.5,
					y1: 23,
					x2: 22.5,
					y2: 37.5
				},
				{
					tag: "circle",
					cx: 38.5,
					cy: 11.5,
					r: 9.2
				},
				{
					tag: "line",
					x1: 32.1,
					y1: 11.5,
					x2: 35.1,
					y2: 11.5
				},
				{
					tag: "line",
					x1: 33.6,
					y1: 10,
					x2: 33.6,
					y2: 13
				},
				{
					tag: "line",
					x1: 37.7,
					y1: 8.8,
					x2: 37.7,
					y2: 14.2
				},
				{
					tag: "line",
					x1: 36.6,
					y1: 9.7,
					x2: 37.7,
					y2: 8.8
				},
				{
					tag: "circle",
					cx: 41.8,
					cy: 10.1,
					r: 1.45
				},
				{
					tag: "circle",
					cx: 41.8,
					cy: 13,
					r: 1.6
				}
			]
		},
		hotDog: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M7 29.5L29.5 7C33.5 3 40 9.5 36 13.5L13.5 36C9.5 40 3 33.5 7 29.5Z"
				},
				{
					tag: "path",
					d: "M12 29L29 12C31.5 9.5 35.5 13.5 33 16L16 33C13.5 35.5 9.5 31.5 12 29Z"
				},
				{
					tag: "path",
					d: "M14 29C15.5 25 18.5 28 20 24C21.5 20 24.5 23 26 19C27.5 15 30.5 18 32 14"
				}
			]
		},
		beerCap18: {
			viewBox: "0 0 48 48",
			strokeWidth: 2,
			primitives: [
				{
					tag: "path",
					d: "M24 6L27.5 8.5L31.8 7.6L33.8 11.4L38.1 12.6L38.2 17L41.5 19.8L39.6 23.8L41.5 27.8L38.2 30.6L38.1 35L33.8 36.2L31.8 40L27.5 39.1L24 41.6L20.5 39.1L16.2 40L14.2 36.2L9.9 35L9.8 30.6L6.5 27.8L8.4 23.8L6.5 19.8L9.8 17L9.9 12.6L14.2 11.4L16.2 7.6L20.5 8.5L24 6Z"
				},
				{
					tag: "circle",
					cx: 24,
					cy: 23.8,
					r: 12
				},
				{
					tag: "line",
					x1: 15.2,
					y1: 23.8,
					x2: 19.8,
					y2: 23.8
				},
				{
					tag: "line",
					x1: 17.5,
					y1: 21.5,
					x2: 17.5,
					y2: 26.1
				},
				{
					tag: "line",
					x1: 23.2,
					y1: 19.8,
					x2: 23.2,
					y2: 27.8
				},
				{
					tag: "line",
					x1: 21.6,
					y1: 21.1,
					x2: 23.2,
					y2: 19.8
				},
				{
					tag: "circle",
					cx: 29.2,
					cy: 21.8,
					r: 2
				},
				{
					tag: "circle",
					cx: 29.2,
					cy: 25.8,
					r: 2.2
				}
			]
		}
	};
	function normalizeText(value) {
		return (value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
	}
	function hashSeed(input) {
		let h = 0x811c9dc5;
		for (let i = 0; i < input.length; i += 1) {
			h ^= input.charCodeAt(i);
			h = Math.imul(h, 16777619);
		}
		return h >>> 0;
	}
	function mulberry32(seed) {
		let a = seed >>> 0;
		return function() {
			a |= 0;
			a = a + 0x6d2b79f5 | 0;
			let t = Math.imul(a ^ a >>> 15, 1 | a);
			t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
			return ((t ^ t >>> 14) >>> 0) / 4294967296;
		};
	}
	/**
	* Sorteia o modo do doodle UMA VEZ de forma determinística pelo id do item:
	* fundo ~28%, fora ~28%, ambos ~30%, nenhum ~14% (claramente o menos frequente).
	*/
	function getDoodleMode(itemId) {
		const rng = mulberry32(hashSeed(`mf-doodle-mode:${String(itemId)}`));
		rng();
		rng();
		const r = rng();
		if (r < .28) return "fundo";
		if (r < .56) return "fora";
		if (r < .86) return "ambos";
		return "nenhum";
	}
	function makePlacement(id, motifKey, opts) {
		const def = MOTIFS[motifKey];
		return {
			id,
			motif: String(motifKey),
			viewBox: def.viewBox,
			primitives: def.primitives,
			strokeWidth: opts.strokeWidth,
			sizePx: opts.sizePx,
			top: opts.top,
			right: opts.right,
			bottom: opts.bottom,
			left: opts.left,
			rotateDeg: opts.rotateDeg,
			opacity: opts.opacity,
			tone: opts.tone,
			zone: opts.zone,
			isAlcoholWarning: opts.isAlcoholWarning
		};
	}
	function pickFrom(arr, rng) {
		return arr[Math.floor(rng() * arr.length) % arr.length];
	}
	function shuffleWithRng(arr, rng) {
		const copy = [...arr];
		for (let i = copy.length - 1; i > 0; i -= 1) {
			const j = Math.floor(rng() * (i + 1));
			const tmp = copy[i];
			copy[i] = copy[j];
			copy[j] = tmp;
		}
		return copy;
	}
	function generateBgPosition(rng) {
		const slot = Math.floor(rng() * 5);
		const jx = Math.round(rng() * 20 - 8);
		const jy = Math.round(rng() * 18 - 8);
		switch (slot) {
			case 0: return {
				top: `${-8 + jy}px`,
				right: `${12 + jx}px`
			};
			case 1: return {
				bottom: `${-10 + jy}px`,
				right: `${10 + jx}px`
			};
			case 2: return {
				top: `${14 + jy}px`,
				left: `${36 + Math.round(rng() * 22)}%`
			};
			case 3: return {
				bottom: `${-8 + jy}px`,
				left: `${26 + Math.round(rng() * 24)}%`
			};
			default: return {
				top: `${-6 + jy}px`,
				right: `${18 + Math.round(rng() * 14)}%`
			};
		}
	}
	function generateEdgePositions(count, theme, rng) {
		const isBar = theme === "bar-hamburgueria";
		const j1 = () => Math.round(rng() * 6 - 3);
		return shuffleWithRng([
			...isBar ? [{
				bottom: `${-16 + j1()}px`,
				right: `${-15 + j1()}px`
			}] : [{
				top: `${-18 + j1()}px`,
				right: `${-16 + j1()}px`
			}],
			{
				bottom: `${-17 + j1()}px`,
				left: `${-14 + j1()}px`
			},
			{
				top: `${-16 + j1()}px`,
				left: `${-13 + j1()}px`
			},
			{
				bottom: `${-16 + j1()}px`,
				right: `${18 + Math.round(rng() * 14)}%`
			},
			{
				top: `${-15 + j1()}px`,
				right: `${22 + Math.round(rng() * 18)}%`
			},
			{
				top: `${36 + Math.round(rng() * 24)}%`,
				right: `${-16 + j1()}px`
			},
			{
				bottom: `${-15 + j1()}px`,
				left: `${22 + Math.round(rng() * 22)}%`
			}
		], rng).slice(0, count);
	}
	function resolveStoreMotifPool(text, catText, storeType, rng) {
		const combined = `${text} ${catText}`;
		if (storeType === "roupas") {
			const roupasAll = [
				"hanger",
				"tshirt",
				"sneaker",
				"glasses",
				"handbag"
			];
			let primary = null;
			if (/\b(tenis|sapato|calcado|calcados|bota|sandalia|sneaker)\b/.test(combined)) primary = "sneaker";
			else if (/\b(oculos|armacao|lente|sol)\b/.test(combined)) primary = "glasses";
			else if (/\b(bolsa|carteira|mochila|bag|tote|clutch)\b/.test(combined)) primary = "handbag";
			else if (/\b(cabide|cabides|organizador|arara)\b/.test(combined)) primary = "hanger";
			else if (/\b(camiseta|camisa|blusa|regata|tee|polo|top)\b/.test(combined)) primary = "tshirt";
			const chosen = primary ?? pickFrom(roupasAll, rng);
			const others = roupasAll.filter((k) => k !== chosen);
			return {
				primaryMotif: chosen,
				bgs: [chosen],
				edges: shuffleWithRng(others, rng).slice(0, 3)
			};
		}
		if (storeType === "joias") {
			const joiasAll = [
				"ring",
				"necklace",
				"earring",
				"diamond",
				"watch"
			];
			let primary = null;
			if (/\b(brinco|brincos|argola|argolas|perola|perolas)\b/.test(combined)) primary = "earring";
			else if (/\b(relogio|relogios|cronografo|pulso)\b/.test(combined)) primary = "watch";
			else if (/\b(colar|colares|gargantilha|corrente|pingente|choker)\b/.test(combined)) primary = "necklace";
			else if (/\b(anel|aneis|alianca|aliancas|solitario)\b/.test(combined)) primary = "ring";
			else if (/\b(diamante|diamantes|brilhante|lapidado|cristal|zirconia)\b/.test(combined)) primary = "diamond";
			const chosen = primary ?? pickFrom(joiasAll, rng);
			const others = joiasAll.filter((k) => k !== chosen);
			return {
				primaryMotif: chosen,
				bgs: [chosen],
				edges: shuffleWithRng(others, rng).slice(0, 3)
			};
		}
		if (storeType === "petshop") {
			const primary = resolvePetShopMotifKey(combined, rng);
			const otherAll = [
				"dog",
				"cat",
				"petFish",
				"boneBiscuit",
				"fishBiscuit",
				"paw"
			].filter((k) => k !== primary);
			return {
				primaryMotif: primary,
				bgs: [primary],
				edges: shuffleWithRng(otherAll, rng).slice(0, 3)
			};
		}
		const cosmeticosAll = [
			"lipstick",
			"perfume",
			"brush",
			"nailPolish",
			"drop"
		];
		let primary = null;
		if (/\b(pincel|pinceis|blush|sombra|contorno|kabuki|po compacto|maquiagem)\b/.test(combined)) primary = /\bbatom|gloss|balm|lip|labial\b/.test(combined) ? "lipstick" : "brush";
		else if (/\b(esmalte|esmaltes|unha|unhas|manicure)\b/.test(combined)) primary = "nailPolish";
		else if (/\b(batom|gloss|balm|lip|labial|tint)\b/.test(combined)) primary = "lipstick";
		else if (/\b(perfume|perfumes|frasco|parfum|colonia|fragrancia|bruma|body splash)\b/.test(combined)) primary = "perfume";
		else if (/\b(gota|gotas|serum|elixir|hidratante|creme|oleo|acido|skincare|gel|locao)\b/.test(combined)) primary = "drop";
		const chosen = primary ?? pickFrom(cosmeticosAll, rng);
		const others = cosmeticosAll.filter((k) => k !== chosen);
		return {
			primaryMotif: chosen,
			bgs: [chosen],
			edges: shuffleWithRng(others, rng).slice(0, 3)
		};
	}
	/**
	* Detecta se um item é bebida alcoólica (excluindo explícitos "sem álcool" / "zero álcool"
	* e usos puramente culinários como "molho de vinho" / "redução de vinho").
	*/
	function isAlcoholicItem(rawText) {
		const norm = normalizeText(rawText);
		if (!norm) return false;
		if (/\b(sem alcool|zero alcool|nao alcoolic[oa]|0,?0%\s*alcool|0,?0%)\b/.test(norm)) return false;
		const culinaryStripped = norm.replace(/\b(ao molho de vinho|molho de vinho|reducao de vinho|ao vinho|molho de cerveja|massa de cerveja|flambad[oa] (?:no|na|com) \w+|geleia de vinho|calda de vinho)\b/g, "");
		return /\b(alcool|alcoolic[oa]|cerveja|chope|chopp|vinho|vinhos|prosecco|espumante|champagne|cachaca|caipirinha|caipiroska|vodka|whisky|whiskey|bourbon|scotch|gin|tequila|rum|saque|sake|junmai|daiginjo|soju|arak|negroni|mojito|margarita|aperol|spritz|martini|boulevardier|highball|licor|conhaque|brandy|aguardente|fernet|campari|vermute|sidra|ipa|pilsen|lager|stout|weiss)\b/.test(culinaryStripped);
	}
	var FOOD_MODEL_MOTIFS = {
		japones: [
			"nigiri",
			"ramenBowl",
			"onigiri",
			"tempuraShrimp",
			"sakeBottle18"
		],
		brasileiro: [
			"feijoadaPot",
			"paoDeQueijo",
			"coxinha",
			"brigadeiro",
			"caipirinha18"
		],
		arabe: [
			"shawarmaSkewer",
			"hummusBowl",
			"esfiha",
			"baklava",
			"arabicCoffeePot"
		],
		neutro: [
			"plateCutlery",
			"coffeeCup",
			"wineGlass18",
			"cakeSlice",
			"saladLeaves"
		],
		"bar-hamburgueria": [
			"burger",
			"fries",
			"beerMug18",
			"hotDog",
			"beerCap18"
		]
	};
	var ALCOHOL_MOTIF_BY_THEME = {
		japones: "sakeBottle18",
		brasileiro: "caipirinha18",
		arabe: "alcoholWarning",
		neutro: "wineGlass18",
		"bar-hamburgueria": "beerMug18"
	};
	function isPlus18Motif(motif) {
		return motif === "alcoholWarning" || motif === "sakeBottle18" || motif === "caipirinha18" || motif === "wineGlass18" || motif === "beerMug18" || motif === "beerCap18";
	}
	function resolveFoodMotifByTheme(text, catText, theme, rng) {
		const combined = `${text} ${catText}`;
		const isAlcoholic = isAlcoholicItem(text);
		const all = FOOD_MODEL_MOTIFS[theme] ?? FOOD_MODEL_MOTIFS.neutro;
		if (isAlcoholic) {
			let alcMotif = ALCOHOL_MOTIF_BY_THEME[theme] ?? "alcoholWarning";
			if (theme === "bar-hamburgueria" && /\b(garrafa|tampinha|long neck|lata|cerveja|ipa|pilsen|lager|stout|weiss)\b/.test(text)) alcMotif = /\b(chope|chopp|caneca|draft)\b/.test(text) ? "beerMug18" : "beerCap18";
			const others = all.filter((k) => k !== alcMotif);
			return {
				primaryMotif: alcMotif,
				bgs: [alcMotif],
				edges: [alcMotif, ...shuffleWithRng(others, rng)],
				forceAlcoholEdge: true
			};
		}
		let primary = null;
		if (theme === "japones") {
			if (/\b(ramen|lamen|udon|soba|missoshiro|sopa|caldo|yakisoba)\b/.test(combined)) primary = "ramenBowl";
			else if (/\b(tempura|camarao|empanado|crocante|ebiten)\b/.test(combined)) primary = "tempuraShrimp";
			else if (/\b(onigiri|bolinho de arroz|nori|arroz)\b/.test(combined)) primary = "onigiri";
			else if (/\b(saque|sake|drink|coquetel|cha|suco|bebida)\b/.test(combined)) primary = isAlcoholicItem(combined) ? "sakeBottle18" : "ramenBowl";
			else if (/\b(nigiri|sushi|sashimi|salmao|atum|peixe|temaki|uramaki|carpaccio|tartar|ususukuri|poke|combinado)\b/.test(combined)) primary = "nigiri";
		} else if (theme === "brasileiro") {
			if (/\b(feijoada|feijao|caldo|moqueca|ensopado|picadinho|cupim|baiao|tutu|panelinha)\b/.test(combined)) primary = "feijoadaPot";
			else if (/\b(pao de queijo|queijo|biscoito|chipa|tapioca)\b/.test(combined)) primary = "paoDeQueijo";
			else if (/\b(coxinha|bolinho|pastel|risole|salgado|croquete|dadinho)\b/.test(combined)) primary = "coxinha";
			else if (/\b(brigadeiro|pudim|quindim|doce|sobremesa|bolo|torta|mousse|pav[eê]|brownie)\b/.test(combined)) primary = "brigadeiro";
			else if (/\b(caipirinha|limao|maracuja)\b/.test(combined) && isAlcoholic) primary = "caipirinha18";
		} else if (theme === "arabe") {
			if (/\b(shawarma|espeto|kafta|kebab|michui|churrasco|grelha|brasa|cordeiro)\b/.test(combined)) primary = "shawarmaSkewer";
			else if (/\b(homus|hummus|grao de bico|babaganuche|babaganoush|coalhada|tahine|pasta|mezze|mezzes)\b/.test(combined)) primary = "hummusBowl";
			else if (/\b(esfiha|esfirra|kibe|quibe|forno|pita|pao sirio)\b/.test(combined)) primary = "esfiha";
			else if (/\b(baklava|malabie|pistache|damasco|doce|sobremesa|halawa)\b/.test(combined)) primary = "baklava";
			else if (/\b(cafe|cha|hortela|limonada|bule|bebida|infusao|cardamomo)\b/.test(combined)) primary = "arabicCoffeePot";
		} else if (theme === "neutro") {
			if (/\b(cafe|expresso|espresso|cappuccino|latte|mocha|cha|infusao|bule)\b/.test(combined)) primary = "coffeeCup";
			else if (/\b(bolo|torta|pudim|doce|sobremesa|tiramisu|brownie|cheesecake|mousse|tartine doce|folhado doce)\b/.test(combined)) primary = "cakeSlice";
			else if (/\b(salada|folha|folhas|verde|rucula|alface|legumes|vegetariano|vegano|ceviche|aspargos|ervas)\b/.test(combined)) primary = "saladLeaves";
			else if (/\b(prato|bife|chorizo|file|carne|peixe|massa|risoto|carpaccio|jantar|almoco|espeto|croquete)\b/.test(combined)) primary = "plateCutlery";
		} else if (/\b(burger|hamburguer|cheeseburger|smash|x-bacon|x-salada|blend|brioche)\b/.test(combined)) primary = "burger";
		else if (/\b(batata|frita|fritas|fries|porcao|pastel|bolinho|crocante|anel de cebola|nugget)\b/.test(combined)) primary = "fries";
		else if (/\b(cachorro|hot dog|hotdog|salsicha|dogao|sanduiche)\b/.test(combined)) primary = "hotDog";
		const nonAlcPool = all.filter((k) => !isPlus18Motif(k));
		const chosen = primary ?? pickFrom(nonAlcPool.length > 0 ? nonAlcPool : all, rng);
		const candidateEdges = (nonAlcPool.length >= 2 ? nonAlcPool : all).filter((k) => k !== chosen);
		return {
			primaryMotif: chosen,
			bgs: [chosen],
			edges: shuffleWithRng(candidateEdges.length > 0 ? candidateEdges : all, rng)
		};
	}
	function resolveMotifPool(text, catText, theme, icone, rng, storeType = "food") {
		if (storeType !== "food") return resolveStoreMotifPool(text, catText, storeType, rng);
		return resolveFoodMotifByTheme(text, catText, theme, rng);
	}
	/**
	* Gera ilustrações neon por item com PRNG seeded pelo itemId:
	* varia modo ('fundo' ~28%, 'fora' ~28%, 'ambos' ~30%, 'nenhum' ~14%),
	* desenho por palavra-chave/tema, posição, rotação (-25° a 25°), tamanho e strokeWidth (1 a 1.5px).
	*/
	function getItemDoodles(input) {
		const idKey = input.itemId !== void 0 ? String(input.itemId) : `${input.nome}:${input.itemIndex ?? 0}`;
		const mode = input.visibilityMode ?? getDoodleMode(idKey);
		if (mode === "nenhum") return [];
		const storeType = input.storeType ?? "food";
		const rng = mulberry32(hashSeed(`mf-doodles:${idKey}:${input.theme}:${storeType}`));
		rng();
		rng();
		const pool = resolveMotifPool(normalizeText(`${input.nome} ${input.descricao || ""}`), normalizeText(input.categoriaNome || ""), input.theme, input.icone, rng, storeType);
		shuffleWithRng([
			"primary",
			"secondary",
			"tertiary"
		], rng);
		input.theme;
		const result = [];
		let bgMotifChosen = null;
		const isVisibleDoodleStyle = true;
		if (mode === "fundo" || mode === "ambos") {
			const bgMotif = pool.primaryMotif && (mode === "fundo" || isVisibleDoodleStyle) ? pool.primaryMotif : pickFrom(pool.bgs, rng);
			bgMotifChosen = bgMotif;
			const bgPos = generateBgPosition(rng);
			const bgSize = Math.round(80 + rng() * 40);
			const bgRot = Math.round(rng() * 40 - 20);
			const bgOpacity = Number((.18 + rng() * .06).toFixed(2));
			const bgStroke = 1.8;
			result.push(makePlacement(`${idKey}-bg`, bgMotif, {
				...bgPos,
				sizePx: bgSize,
				rotateDeg: bgRot,
				opacity: bgOpacity,
				tone: "primary",
				zone: "bg",
				strokeWidth: bgStroke,
				isAlcoholWarning: isPlus18Motif(bgMotif)
			}));
		}
		if (mode === "fora" || mode === "ambos") {
			const edgeCount = 2;
			const edgePositions = generateEdgePositions(edgeCount, input.theme, rng);
			const shuffledEdges = shuffleWithRng(pool.edges, rng);
			const chosenMotifs = [];
			if (pool.forceAlcoholEdge && pool.primaryMotif) chosenMotifs.push(pool.primaryMotif);
			else if (pool.primaryMotif && bgMotifChosen !== pool.primaryMotif) chosenMotifs.push(pool.primaryMotif);
			for (const m of shuffledEdges) {
				if (chosenMotifs.length >= edgeCount) break;
				if (!chosenMotifs.includes(m)) chosenMotifs.push(m);
			}
			while (chosenMotifs.length < edgeCount) chosenMotifs.push(shuffledEdges[chosenMotifs.length % shuffledEdges.length]);
			for (let i = 0; i < edgeCount; i += 1) {
				const motif = chosenMotifs[i];
				const pos = edgePositions[i];
				const isAlc = isPlus18Motif(motif);
				const sizePx = Math.round(28 + rng() * 12);
				const rotateDeg = isAlc ? Math.round(rng() * 20 - 10) : Math.round(rng() * 50 - 25);
				const opacity = Number((.72 + rng() * .14).toFixed(2));
				const strokeWidth = 2;
				result.push(makePlacement(`${idKey}-edge-${i}`, motif, {
					...pos,
					sizePx,
					rotateDeg,
					opacity,
					tone: "primary",
					zone: "edge",
					strokeWidth,
					isAlcoholWarning: isAlc
				}));
			}
		}
		return result;
	}
	/**
	* Resolve o desenho oficial do Pet Shop pelas palavras-chave:
	* cão/cachorro/dog = cachorro; gato/felino = gato; peixe/aquário = peixe;
	* ração/petisco/biscoito/osso = biscoito (osso ou peixe); sem correspondência = patinha.
	*/
	function resolvePetShopMotifKey(combinedNormalized, rng) {
		if (/\b(cao|caes|cachorro|cachorros|dog|dogs)\b/.test(combinedNormalized)) return "dog";
		if (/\b(gato|gatos|felino|felinos)\b/.test(combinedNormalized)) return "cat";
		if (/\b(peixe|peixes|aquario|aquarios)\b/.test(combinedNormalized)) return "petFish";
		if (/\b(racao|racoes|petisco|petiscos|biscoito|biscoitos|osso|ossos)\b/.test(combinedNormalized)) {
			if (rng) return rng() < .5 ? "boneBiscuit" : "fishBiscuit";
			return "boneBiscuit";
		}
		return "paw";
	}
	function getPetShopDrawingDef(input) {
		const motifKey = resolvePetShopMotifKey(normalizeText(`${input.nome} ${input.descricao || ""} ${input.categoriaNome || ""}`), input.seed ? mulberry32(hashSeed(`petshop-draw:${input.seed}`)) : void 0);
		const def = MOTIFS[motifKey] || MOTIFS.paw;
		return {
			motif: motifKey,
			viewBox: def.viewBox,
			primitives: def.primitives
		};
	}
	/**
	* Ilustração nítida no canto da seção de categoria.
	*/
	function getSectionDoodles(input) {
		const text = normalizeText(input.nome);
		const secIdx = input.sectionIndex ?? 0;
		const tones = [
			"primary",
			"secondary",
			"tertiary"
		];
		const opacity = input.theme === "neutro" ? .42 : .48;
		const storeType = input.storeType ?? "food";
		let motif = "cutlery";
		if (storeType === "roupas") motif = /\b(calcado|calcados|tenis|sapato|bota|sandalia)\b/.test(text) ? "sneaker" : /\b(oculos|sol|lente)\b/.test(text) ? "glasses" : /\b(bolsa|bolsas|mochila|carteira|acessorio|acessorios)\b/.test(text) ? "handbag" : /\b(camiseta|camisa|blusa|regata)\b/.test(text) ? "tshirt" : "hanger";
		else if (storeType === "joias") motif = /\b(colar|colares|pingente|gargantilha)\b/.test(text) ? "necklace" : /\b(brinco|brincos|argola|perola)\b/.test(text) ? "earring" : /\b(relogio|relogios|pulso)\b/.test(text) ? "watch" : /\b(anel|aneis|alianca|aliancas|solitario)\b/.test(text) ? "ring" : "diamond";
		else if (storeType === "petshop") motif = resolvePetShopMotifKey(text);
		else if (storeType === "cosmeticos") motif = /\b(batom|labio|labial|gloss|balm)\b/.test(text) ? "lipstick" : /\b(pincel|pinceis|maquiagem|blush|sombra)\b/.test(text) ? "brush" : /\b(perfume|perfumes|fragrancia|colonia|parfum)\b/.test(text) ? "perfume" : /\b(unha|unhas|esmalte)\b/.test(text) ? "nailPolish" : "drop";
		else if (input.theme === "japones") motif = /\b(bebida|saque|drink|coquetel)\b/.test(text) || input.icone === "wine" ? "sakeBottle18" : /\b(ramen|lamen|udon|quente|brasa|robata)\b/.test(text) || input.icone === "flame" ? "ramenBowl" : /\b(tempura|camarao)\b/.test(text) ? "tempuraShrimp" : /\b(onigiri|arroz)\b/.test(text) ? "onigiri" : "nigiri";
		else if (input.theme === "brasileiro") motif = /\b(bebida|caipirinha|drink|chope|cerveja)\b/.test(text) || input.icone === "wine" ? "caipirinha18" : /\b(sobremesa|doce|brigadeiro|pudim)\b/.test(text) || input.icone === "cake" ? "brigadeiro" : /\b(petisco|salgado|coxinha|pastel|bolinho)\b/.test(text) ? "coxinha" : /\b(queijo|pao)\b/.test(text) ? "paoDeQueijo" : "feijoadaPot";
		else if (input.theme === "arabe") motif = /\b(bebida|cafe|cha|drink)\b/.test(text) || input.icone === "wine" ? "arabicCoffeePot" : /\b(doce|sobremesa|baklava)\b/.test(text) || input.icone === "cake" ? "baklava" : /\b(forno|esfiha|kibe|pao)\b/.test(text) ? "esfiha" : /\b(grelha|espeto|shawarma|kafta|brasa)\b/.test(text) || input.icone === "flame" ? "shawarmaSkewer" : "hummusBowl";
		else if (input.theme === "bar-hamburgueria") motif = /\b(chope|chopp|cerveja|drink|torneira|bebida)\b/.test(text) || input.icone === "wine" ? "beerMug18" : /\b(porcao|porcoes|batata|frita|dividir|petisco)\b/.test(text) ? "fries" : /\b(hot dog|cachorro)\b/.test(text) ? "hotDog" : "burger";
		else motif = /\b(vinho|drink|bebida|taca)\b/.test(text) || input.icone === "wine" ? "wineGlass18" : /\b(cafe|cha)\b/.test(text) || input.icone === "coffee" ? "coffeeCup" : /\b(doce|sobremesa|bolo)\b/.test(text) || input.icone === "cake" ? "cakeSlice" : /\b(salada|verde|leve|entrada)\b/.test(text) || input.icone === "salad" ? "saladLeaves" : "plateCutlery";
		return [makePlacement(`sec-${secIdx}`, motif, {
			sizePx: 64,
			top: "-4px",
			right: "82px",
			rotateDeg: -10,
			opacity,
			tone: tones[(secIdx + 1) % 3],
			zone: "edge",
			strokeWidth: 1.25
		})];
	}
	// shared/ratings.ts
	function formatRatingValue(average) {
		return average.toFixed(1).replace(".", ",");
	}
	function summarizeRealReviews(reviews) {
		if (!reviews || reviews.length === 0) return {
			hasRatings: false,
			average: 0,
			averageFormatted: "",
			count: 0,
			reviews: []
		};
		const totalStars = reviews.reduce((sum, rev) => sum + Math.min(5, Math.max(1, Number(rev.stars) || 0)), 0);
		const average = Number((totalStars / reviews.length).toFixed(1));
		return {
			hasRatings: true,
			average,
			averageFormatted: formatRatingValue(average),
			count: reviews.length,
			reviews
		};
	}
	// shared/storeOrders.ts
	/**
	* Remove acentos, converte para maiúsculas e mantém caracteres seguros para EMV Pix.
	*/
	function normalizeEmvText(raw, maxLen) {
		return String(raw ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9 .\-]/g, "").replace(/\s+/g, " ").trim().slice(0, maxLen);
	}
	function extractDigits(raw) {
		return String(raw ?? "").replace(/\D/g, "");
	}
	function getActiveStorePaymentMethods(config) {
		const hasWhatsApp = Boolean(config?.whatsappEnabled && extractDigits(config?.whatsappNumber || "").length >= 10);
		const hasPix = Boolean(config?.pixEnabled && String(config?.pixKey || "").trim().length >= 3 && normalizeEmvText(config?.pixReceiverName || "", 25).length >= 1 && normalizeEmvText(config?.pixCity || "", 15).length >= 1);
		return {
			hasWhatsApp,
			hasPix,
			hasAny: hasWhatsApp || hasPix
		};
	}
	// shared/storeTypes.ts
	var ROUPAS_CARD_PATTERN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cg fill='none' stroke='%23e2452b' stroke-width='1' stroke-opacity='0.13' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 14C16 12.2 14.5 11 16 9.8C17.4 8.7 19.2 10 18.2 11.7L16 14Z'/%3E%3Cpath d='M16 14L6 21.5H26L16 14Z'/%3E%3Cpath d='M42 40C42 38.2 40.5 37 42 35.8C43.4 34.7 45.2 36 44.2 37.7L42 40Z'/%3E%3Cpath d='M42 40L32 47.5H52L42 40Z'/%3E%3Cpath d='M4 32H26 M30 14H52' stroke-dasharray='3 3'/%3E%3Cpath d='M28 4V26 M28 32V52' stroke-dasharray='3 3'/%3E%3C/g%3E%3C/svg%3E")`;
	var JOIAS_CARD_PATTERN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52'%3E%3Cg fill='none' stroke='%23d9b46a' stroke-width='1' stroke-opacity='0.095' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 6H24L29 13L18 26L7 13L12 6Z'/%3E%3Cpath d='M7 13H29 M12 6L15 13L18 26L21 13L24 6 M15 13L18 6L21 13'/%3E%3Cpath d='M40 30L42 35.5L47.5 37.5L42 39.5L40 45L38 39.5L32.5 37.5L38 35.5Z'/%3E%3Cpath d='M40 9L41.2 12L44 13L41.2 14L40 17L38.8 14L36 13L38.8 12Z'/%3E%3Cpath d='M12 36L13 38.5L15.5 39.5L13 40.5L12 43L11 40.5L8.5 39.5L11 38.5Z'/%3E%3C/g%3E%3C/svg%3E")`;
	var PETSHOP_CARD_PATTERN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cg fill='none' stroke='%2314a6a0' stroke-width='1' stroke-opacity='0.13' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='10' cy='14' r='1.7'/%3E%3Ccircle cx='14.5' cy='10.5' r='1.7'/%3E%3Ccircle cx='19.5' cy='10.5' r='1.7'/%3E%3Ccircle cx='24' cy='14' r='1.7'/%3E%3Cpath d='M12.5 21C12.5 18 14.5 16.2 17 16.2C19.5 16.2 21.5 18 21.5 21C21.5 23.2 19.6 24.4 17 24.4C14.4 24.4 12.5 23.2 12.5 21Z'/%3E%3Cpath d='M34.5 15C33 15 32 13.8 32 12.4C32 11 33.2 10 34.5 10C35.8 10 36.8 10.9 37 12H45C45.2 10.9 46.2 10 47.5 10C48.8 10 50 11 50 12.4C50 13.8 49 15 47.5 15C49 15 50 16.2 50 17.6C50 19 48.8 20 47.5 20C46.2 20 45.2 19.1 45 18H37C36.8 19.1 35.8 20 34.5 20C33.2 20 32 19 32 17.6C32 16.2 33 15 34.5 15Z'/%3E%3Cpath d='M8.5 41C7 41 6 39.8 6 38.4C6 37 7.2 36 8.5 36C9.8 36 10.8 36.9 11 38H19C19.2 36.9 20.2 36 21.5 36C22.8 36 24 37 24 38.4C24 39.8 23 41 21.5 41C23 41 24 42.2 24 43.6C24 45 22.8 46 21.5 46C20.2 46 19.2 45.1 19 44H11C10.8 45.1 9.8 46 8.5 46C7.2 46 6 45 6 43.6C6 42.2 7 41 8.5 41Z'/%3E%3Ccircle cx='35' cy='40' r='1.7'/%3E%3Ccircle cx='39.5' cy='36.5' r='1.7'/%3E%3Ccircle cx='44.5' cy='36.5' r='1.7'/%3E%3Ccircle cx='49' cy='40' r='1.7'/%3E%3Cpath d='M37.5 47C37.5 44 39.5 42.2 42 42.2C44.5 42.2 46.5 44 46.5 47C46.5 49.2 44.6 50.4 42 50.4C39.4 50.4 37.5 49.2 37.5 47Z'/%3E%3C/g%3E%3C/svg%3E")`;
	var COSMETICOS_CARD_PATTERN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52'%3E%3Cg fill='none' stroke='%23b8566b' stroke-width='1' stroke-opacity='0.13' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 7C14 7 20 14.5 20 19A6 6 0 1 1 8 19C8 14.5 14 7 14 7Z'/%3E%3Cpath d='M38 28C38 28 43 34.5 43 38.5A5 5 0 1 1 33 38.5C33 34.5 38 28 38 28Z'/%3E%3Cpath d='M32 20C32 12.5 37.5 7 45 7C45 14.5 39.5 20 32 20Z'/%3E%3Cline x1='32' y1='20' x2='41' y2='11'/%3E%3Cpath d='M8 44C8 37.5 13 32.5 19.5 32.5C19.5 39 14.5 44 8 44Z'/%3E%3Cline x1='8' y1='44' x2='16' y2='36'/%3E%3C/g%3E%3C/svg%3E")`;
	var STORE_TYPES = {
		food: {
			id: "food",
			tabName: "Meus Cardápios",
			isStore: false,
			defaultTheme: "japones",
			categoryIconKey: "utensils",
			visualModels: [],
			colors: {
				bg: "#0f0f11",
				card: "#151518",
				accent: "#d4af37",
				primary: "#f5cd47",
				secondary: "#e88ca5",
				tertiary: "#5eead4"
			},
			fonts: {
				display: "'Playfair Display', Georgia, serif",
				body: "'Inter', system-ui, sans-serif"
			},
			suggestedCategories: [
				"Entradas Frias",
				"Entradas Quentes",
				"Pratos Principais",
				"Sobremesas",
				"Drinks e Bebidas"
			],
			doodleKeywords: [
				"sushi",
				"ramen",
				"burger",
				"steak",
				"cocktail",
				"dessert",
				"coffee",
				"salad"
			],
			imageSearchKeywords: [
				"gourmet dish",
				"restaurant food",
				"craft cocktail"
			],
			backgroundPattern: "",
			texts: {
				panelTitle: "Painel de Cardápios",
				panelSubtitle: "Gerencie cardápios digitais publicados, acompanhe a cobertura de fotos por prato, baixe em PDF, exporte o código ZIP ou gere o QR Code das mesas.",
				newButton: "Novo Cardápio",
				createFirstButton: "Criar Primeiro Cardápio",
				emptyTitle: "Nenhum cardápio criado ainda",
				emptyDesc: "Cole uma lista de pratos ou envie um arquivo .txt/.csv para estruturar seu cardápio automaticamente com IA.",
				wizardTitle: "Criar Novo Cardápio Digital",
				wizardSubtitle: "Importe sua lista de pratos, escolha o modo de imagens e publique com link próprio.",
				editHeaderLabel: "Editar Cardápio",
				nameLabel: "Nome do Restaurante *",
				namePlaceholder: "Ex: Imai Izakaya",
				subtitlePlaceholder: "Ex: Cozinha Japonesa Contemporânea",
				experienceLabel: "Texto sobre a experiência",
				experiencePlaceholder: "Conte brevemente a proposta gastronômica da casa...",
				pastePlaceholder: "Cole aqui seu cardápio completo (categorias, pratos, descrições e preços em R$)...",
				samplePasteText: `Imai Izakaya - Cozinha Japonesa na Brasa

ENTRADAS FRIAS
Carpaccio de Salmao Trufado - R$ 58,00
Tartar de Atum com Abacate e Nori - R$ 64,00
Sunomono de Polvo - R$ 39,00

ENTRADAS QUENTES
Gyoza Suino na Chapa (6 unidades) - R$ 38,00
Karaage Crocante com Maionese de Yuzu - R$ 44,00
Katsu Sando de Wagyu - R$ 89,00

DRINKS E SAQUES
Yuzu Highball - R$ 48,00
Matcha Tonic Sem Alcool - R$ 26,00`,
				itemSingular: "prato",
				itemPlural: "itens",
				addItemButton: "Adicionar prato nesta categoria",
				newItemDefaultName: "Novo Prato",
				ctaLabel: "Pedir / Adicionar",
				modalCtaLabel: "Adicionar à Comanda",
				cartLabel: "Comanda",
				cartTitle: "Sua Comanda",
				emptyCartText: "Sua comanda está vazia. Clique em \"Pedir / Adicionar\" nos pratos para simular o pedido.",
				clearCartLabel: "Limpar Comanda",
				checkoutButtonLabel: "Finalizar pedido",
				viewAllCta: "Ver Cardápio Completo",
				viewCartCta: "Ver Comanda",
				heroKicker: "Cardápio Oficial",
				searchPlaceholder: "Buscar prato, ingrediente ou categoria...",
				emptyFilterText: "Nenhum prato encontrado para este filtro ou termo de busca.",
				reviewPlaceholder: "Conte o que você achou deste prato...",
				fallbackDesc: "Prato preparado na hora com ingredientes selecionados.",
				popularFilterLabel: "Mais Pedidos",
				specialtyFilterLabel: "Especialidades",
				popularBadgeLabel: "Mais Pedido",
				specialtyBadgeLabel: "Especialidade",
				publishButtonLabel: "Publicar Cardápio (mesmo sem fotos)",
				publishedStatusLabel: "Cardápio publicado",
				publicUrlPrefix: "/cardapio/",
				aiDomainInstruction: "restaurante"
			}
		},
		roupas: {
			id: "roupas",
			tabName: "Loja de Roupas",
			isStore: true,
			defaultTheme: "japones",
			categoryIconKey: "hanger",
			visualModels: [{
				id: "roupas-editorial-neon",
				name: "Modelo Roupas — Linho & Tomate",
				subtitle: "Linho #ece7df & Vermelho Tomate #e2452b · Bodoni Moda & Inter",
				baseTheme: "neutro",
				bg: "#ece7df",
				card: "#f7f3ec",
				accent: "#e2452b",
				accentText: "#0b0b0d",
				text: "#141414",
				muted: "#4b453f",
				primary: "#e2452b",
				secondary: "#262626",
				tertiary: "#8c3322",
				fontDisplay: "'Bodoni Moda', 'Playfair Display', Georgia, serif",
				fontBody: "'Inter', system-ui, sans-serif",
				googleFontsFamilyParam: "Bodoni+Moda:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600;700",
				heroTextureUrl: "/src/assets/images/hero_texture_travertine_1797042166256.jpg",
				backgroundPattern: ROUPAS_CARD_PATTERN
			}],
			colors: {
				bg: "#ece7df",
				card: "#f7f3ec",
				accent: "#e2452b",
				primary: "#e2452b",
				secondary: "#262626",
				tertiary: "#8c3322"
			},
			fonts: {
				display: "'Bodoni Moda', 'Playfair Display', Georgia, serif",
				body: "'Inter', system-ui, sans-serif"
			},
			suggestedCategories: [
				"Camisetas",
				"Calças",
				"Vestidos",
				"Casacos",
				"Calçados",
				"Acessórios"
			],
			doodleKeywords: [
				"camiseta",
				"cabide",
				"tênis",
				"óculos",
				"bolsa",
				"boné",
				"vestido"
			],
			imageSearchKeywords: [
				"t-shirt fashion",
				"silk dress fashion",
				"denim jacket fashion",
				"leather handbag fashion",
				"sneakers fashion"
			],
			backgroundPattern: ROUPAS_CARD_PATTERN,
			texts: {
				panelTitle: "Loja de Roupas",
				panelSubtitle: "Gerencie suas lojas de moda e vestuário, importe catálogos com IA, configure fotos, exporte o código ZIP ou compartilhe o link e QR Code.",
				newButton: "Nova Loja",
				createFirstButton: "Criar Primeira Loja",
				emptyTitle: "Nenhuma loja de roupas criada ainda",
				emptyDesc: "Cole sua lista de produtos ou envie um arquivo .txt/.csv para estruturar seu catálogo de moda com IA.",
				wizardTitle: "Criar Nova Loja de Roupas",
				wizardSubtitle: "Importe seu catálogo de produtos, escolha o modo de imagens e publique sua vitrine.",
				editHeaderLabel: "Editar Loja",
				nameLabel: "Nome da Loja *",
				namePlaceholder: "Ex: Atelier Aura Moda",
				subtitlePlaceholder: "Ex: Moda Contemporânea & Alfaiataria Autoral",
				experienceLabel: "Texto sobre a marca",
				experiencePlaceholder: "Apresente a curadoria de tecidos, caimento e coleção da loja...",
				pastePlaceholder: "Cole aqui sua lista de produtos (categorias, nomes das peças, descrições e preços em R$)...",
				samplePasteText: `Atelier Aura - Colecao Essenciais

CAMISETAS
Camiseta Algodao Pima Preta - R$ 149,00
Camiseta Oversized Rosa Neon - R$ 169,00

VESTIDOS
Vestido Midi Seda Champagne - R$ 489,00

CALCADOS E ACESSORIOS
Tenis Urbano Couro Branco - R$ 429,00
Bolsa Tiracolo Couro Legitimo - R$ 390,00
Oculos de Sol Acetato - R$ 240,00`,
				itemSingular: "produto",
				itemPlural: "produtos",
				addItemButton: "Adicionar produto nesta categoria",
				newItemDefaultName: "Novo Produto",
				ctaLabel: "Adicionar ao carrinho",
				modalCtaLabel: "Adicionar ao carrinho",
				cartLabel: "Carrinho",
				cartTitle: "Seu Carrinho",
				emptyCartText: "Seu carrinho está vazio. Clique em \"Adicionar ao carrinho\" nos produtos para começar.",
				clearCartLabel: "Limpar carrinho",
				checkoutButtonLabel: "Finalizar compra",
				viewAllCta: "Ver Catálogo Completo",
				viewCartCta: "Ver Carrinho",
				heroKicker: "Coleção Oficial · Moda & Estilo",
				searchPlaceholder: "Buscar peça, tecido, categoria...",
				emptyFilterText: "Nenhum produto encontrado para este filtro ou termo de busca.",
				reviewPlaceholder: "Conte o que você achou deste produto...",
				fallbackDesc: "Peça selecionada com acabamento premium e caimento impecável.",
				popularFilterLabel: "Mais Vendidos",
				specialtyFilterLabel: "Destaques",
				popularBadgeLabel: "Mais Vendido",
				specialtyBadgeLabel: "Destaque",
				publishButtonLabel: "Publicar Loja (mesmo sem fotos)",
				publishedStatusLabel: "Loja publicada",
				publicUrlPrefix: "/cardapio/",
				aiDomainInstruction: "loja de roupas e moda"
			}
		},
		joias: {
			id: "joias",
			tabName: "Joias",
			isStore: true,
			defaultTheme: "japones",
			categoryIconKey: "diamond",
			visualModels: [{
				id: "joias-atelier-champagne",
				name: "Modelo Joias — Azul-Noite & Ouro",
				subtitle: "Azul-Noite #0c1020 & Ouro #d9b46a · Cormorant Garamond & Inter",
				baseTheme: "japones",
				bg: "#0c1020",
				card: "#151b33",
				accent: "#d9b46a",
				accentText: "#0c1020",
				text: "#f1ece3",
				muted: "#c5bfb5",
				primary: "#d9b46a",
				secondary: "#e2e8f0",
				tertiary: "#c084fc",
				fontDisplay: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
				fontBody: "'Inter', system-ui, sans-serif",
				googleFontsFamilyParam: "Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600;700",
				heroTextureUrl: "/src/assets/images/hero_texture_slate_1797042164488.jpg",
				backgroundPattern: JOIAS_CARD_PATTERN
			}],
			colors: {
				bg: "#0c1020",
				card: "#151b33",
				accent: "#d9b46a",
				primary: "#d9b46a",
				secondary: "#e2e8f0",
				tertiary: "#c084fc"
			},
			fonts: {
				display: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
				body: "'Inter', system-ui, sans-serif"
			},
			suggestedCategories: [
				"Anéis",
				"Colares",
				"Brincos",
				"Pulseiras",
				"Conjuntos",
				"Alianças"
			],
			doodleKeywords: [
				"anel",
				"colar",
				"brinco",
				"pulseira",
				"diamante",
				"pérola",
				"relógio"
			],
			imageSearchKeywords: [
				"gold ring jewelry",
				"diamond necklace jewelry",
				"luxury earrings jewelry",
				"gold bracelet jewelry"
			],
			backgroundPattern: JOIAS_CARD_PATTERN,
			texts: {
				panelTitle: "Joias & Semijoias",
				panelSubtitle: "Gerencie suas vitrines de joalheria, importe peças com IA, selecione fotos em alta resolução, baixe em PDF ou exporte o código ZIP.",
				newButton: "Nova Loja",
				createFirstButton: "Criar Primeira Loja",
				emptyTitle: "Nenhuma loja de joias criada ainda",
				emptyDesc: "Cole sua lista de peças ou envie um arquivo .txt/.csv para estruturar seu catálogo de joias com IA.",
				wizardTitle: "Criar Nova Loja de Joias",
				wizardSubtitle: "Importe seu catálogo de joias, configure imagens e publique sua vitrine digital.",
				editHeaderLabel: "Editar Joalheria",
				nameLabel: "Nome da Loja *",
				namePlaceholder: "Ex: Maison Lumière Joias",
				subtitlePlaceholder: "Ex: Alta Joalheria & Design Autoral em Ouro 18k",
				experienceLabel: "Texto sobre a joalheria",
				experiencePlaceholder: "Descreva os materiais nobres, cravação artesanal e garantia das peças...",
				pastePlaceholder: "Cole aqui sua lista de joias (categorias, nomes das peças, descrições e preços em R$)...",
				samplePasteText: `Maison Lumiere - Joalheria Autoral

ANEIS
Anel Solitario Ouro 18k com Diamante - R$ 2.890,00
Alianca Anatomica Fosca - R$ 1.450,00

COLARES E BRINCOS
Colar Ponto de Luz Ouro Branco - R$ 1.320,00
Brinco Perola Natural e Champagne - R$ 680,00
Pulseira Riviera Zirconias - R$ 790,00`,
				itemSingular: "produto",
				itemPlural: "produtos",
				addItemButton: "Adicionar produto nesta categoria",
				newItemDefaultName: "Nova Joia",
				ctaLabel: "Adicionar ao carrinho",
				modalCtaLabel: "Adicionar ao carrinho",
				cartLabel: "Carrinho",
				cartTitle: "Seu Carrinho",
				emptyCartText: "Seu carrinho está vazio. Clique em \"Adicionar ao carrinho\" nas peças para selecionar.",
				clearCartLabel: "Limpar carrinho",
				checkoutButtonLabel: "Finalizar compra",
				viewAllCta: "Ver Coleção Completa",
				viewCartCta: "Ver Carrinho",
				heroKicker: "Joalheria Fina · Ouro & Pedras",
				searchPlaceholder: "Buscar anel, colar, brinco, ouro...",
				emptyFilterText: "Nenhum produto encontrado para este filtro ou termo de busca.",
				reviewPlaceholder: "Conte o que você achou desta joia...",
				fallbackDesc: "Peça de acabamento fino produzida com metais selecionados.",
				popularFilterLabel: "Mais Vendidos",
				specialtyFilterLabel: "Edição Limitada",
				popularBadgeLabel: "Mais Vendido",
				specialtyBadgeLabel: "Exclusivo",
				publishButtonLabel: "Publicar Loja (mesmo sem fotos)",
				publishedStatusLabel: "Loja publicada",
				publicUrlPrefix: "/cardapio/",
				aiDomainInstruction: "joalheria e loja de joias e acessórios"
			}
		},
		petshop: {
			id: "petshop",
			tabName: "Pet Shop",
			isStore: true,
			defaultTheme: "japones",
			categoryIconKey: "paw",
			visualModels: [{
				id: "petshop-mel-botanico",
				name: "Modelo Pet Shop — Creme & Turquesa",
				subtitle: "Creme #fff6e5 & Turquesa #14a6a0 · Fredoka & Nunito",
				baseTheme: "neutro",
				bg: "#fff6e5",
				card: "#ffffff",
				accent: "#14a6a0",
				accentText: "#0c181d",
				text: "#23323a",
				muted: "#485b66",
				primary: "#14a6a0",
				secondary: "#ff8a1f",
				tertiary: "#23323a",
				fontDisplay: "'Fredoka', 'Nunito', system-ui, sans-serif",
				fontBody: "'Nunito', system-ui, sans-serif",
				googleFontsFamilyParam: "Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800",
				heroTextureUrl: "/src/assets/images/hero_texture_travertine_1797042166256.jpg",
				backgroundPattern: PETSHOP_CARD_PATTERN
			}],
			colors: {
				bg: "#fff6e5",
				card: "#ffffff",
				accent: "#14a6a0",
				primary: "#14a6a0",
				secondary: "#ff8a1f",
				tertiary: "#23323a"
			},
			fonts: {
				display: "'Fredoka', 'Nunito', system-ui, sans-serif",
				body: "'Nunito', system-ui, sans-serif"
			},
			suggestedCategories: [
				"Rações",
				"Petiscos",
				"Brinquedos",
				"Higiene",
				"Camas e Casinhas",
				"Banho e Tosa"
			],
			doodleKeywords: [
				"patinha",
				"osso",
				"bolinha",
				"peixe",
				"coleira",
				"comedouro",
				"gato",
				"cachorro"
			],
			imageSearchKeywords: [
				"dog food",
				"dog collar",
				"cat toy",
				"pet grooming",
				"dog treats"
			],
			backgroundPattern: PETSHOP_CARD_PATTERN,
			texts: {
				panelTitle: "Pet Shop",
				panelSubtitle: "Gerencie lojas pet com rações, acessórios, brinquedos e higiene. Importe seu catálogo com IA, gere QR Code, PDF ou exporte em ZIP.",
				newButton: "Nova Loja",
				createFirstButton: "Criar Primeira Loja",
				emptyTitle: "Nenhum pet shop criado ainda",
				emptyDesc: "Cole sua lista de produtos pet ou envie um arquivo .txt/.csv para organizar seu catálogo com IA.",
				wizardTitle: "Criar Novo Pet Shop",
				wizardSubtitle: "Importe rações, petiscos e acessórios, escolha as fotos e publique sua loja.",
				editHeaderLabel: "Editar Pet Shop",
				nameLabel: "Nome do Pet Shop *",
				namePlaceholder: "Ex: Patas & Afeto Pet Boutique",
				subtitlePlaceholder: "Ex: Nutrição Natural, Acessórios & Bem-Estar Animal",
				experienceLabel: "Texto sobre a loja",
				experiencePlaceholder: "Conte sobre o cuidado com cães e gatos, entrega rápida e linha natural...",
				pastePlaceholder: "Cole aqui sua lista de produtos pet (categorias, produtos, descrições e preços em R$)...",
				samplePasteText: `Patas & Afeto - Pet Shop Boutique

RACOES
Racao Super Premium Caes Adultos 10kg - R$ 219,00
Racao Salmao e Peixe Gatos Castrados 3kg - R$ 148,00

PETISCOS E BRINQUEDOS
Petisco Natural Osso Assado - R$ 34,00
Bolinha Interativa Pula-Pula - R$ 42,00
Coleira Couro Artesanal com Medalha - R$ 89,00
Comedouro Duplo Ceramica - R$ 96,00`,
				itemSingular: "produto",
				itemPlural: "produtos",
				addItemButton: "Adicionar produto nesta categoria",
				newItemDefaultName: "Novo Produto Pet",
				ctaLabel: "Adicionar ao carrinho",
				modalCtaLabel: "Adicionar ao carrinho",
				cartLabel: "Carrinho",
				cartTitle: "Seu Carrinho",
				emptyCartText: "Seu carrinho está vazio. Adicione produtos para o seu pet!",
				clearCartLabel: "Limpar carrinho",
				checkoutButtonLabel: "Finalizar compra",
				viewAllCta: "Ver Produtos Pet",
				viewCartCta: "Ver Carrinho",
				heroKicker: "Cuidado, Nutrição & Diversão Pet",
				searchPlaceholder: "Buscar ração, coleira, brinquedo, higiene...",
				emptyFilterText: "Nenhum produto encontrado para este filtro ou termo de busca.",
				reviewPlaceholder: "Conte o que seu pet achou deste produto...",
				fallbackDesc: "Produto selecionado com segurança e qualidade para o bem-estar do seu pet.",
				popularFilterLabel: "Favoritos dos Pets",
				specialtyFilterLabel: "Linha Natural",
				popularBadgeLabel: "Mais Vendido",
				specialtyBadgeLabel: "Natural",
				publishButtonLabel: "Publicar Pet Shop (mesmo sem fotos)",
				publishedStatusLabel: "Loja publicada",
				publicUrlPrefix: "/cardapio/",
				aiDomainInstruction: "pet shop e loja de produtos para animais de estimação"
			}
		},
		cosmeticos: {
			id: "cosmeticos",
			tabName: "Cosméticos",
			isStore: true,
			defaultTheme: "japones",
			categoryIconKey: "lipstick",
			visualModels: [{
				id: "cosmeticos-velvet-rose",
				name: "Modelo Cosméticos — Rosé & Porcelana",
				subtitle: "Porcelana #f8ece8 & Rosé #b8566b · Playfair Display & Poppins",
				baseTheme: "neutro",
				bg: "#f8ece8",
				card: "#fffaf8",
				accent: "#b8566b",
				accentText: "#ffffff",
				text: "#3a2328",
				muted: "#614148",
				primary: "#b8566b",
				secondary: "#e9c7bd",
				tertiary: "#7c4553",
				fontDisplay: "'Playfair Display', Georgia, serif",
				fontBody: "'Poppins', 'Inter', system-ui, sans-serif",
				googleFontsFamilyParam: "Playfair+Display:ital,wght@0,600;0,700;1,500;1,600&family=Poppins:wght@400;500;600;700",
				heroTextureUrl: "/src/assets/images/hero_texture_travertine_1797042166256.jpg",
				backgroundPattern: COSMETICOS_CARD_PATTERN
			}],
			colors: {
				bg: "#f8ece8",
				card: "#fffaf8",
				accent: "#b8566b",
				primary: "#b8566b",
				secondary: "#e9c7bd",
				tertiary: "#7c4553"
			},
			fonts: {
				display: "'Playfair Display', Georgia, serif",
				body: "'Poppins', 'Inter', system-ui, sans-serif"
			},
			suggestedCategories: [
				"Maquiagem",
				"Skincare",
				"Cabelos",
				"Perfumes",
				"Corpo e Banho",
				"Unhas"
			],
			doodleKeywords: [
				"batom",
				"frasco de perfume",
				"pincel",
				"esmalte",
				"gota",
				"folha",
				"espelho"
			],
			imageSearchKeywords: [
				"lipstick",
				"skincare serum",
				"perfume bottle",
				"face cream cosmetic",
				"makeup palette"
			],
			backgroundPattern: COSMETICOS_CARD_PATTERN,
			texts: {
				panelTitle: "Cosméticos & Beleza",
				panelSubtitle: "Gerencie catálogos de skincare, maquiagem e perfumaria. Estruture produtos com IA, adicione fotos, gere QR Code ou exporte o ZIP.",
				newButton: "Nova Loja",
				createFirstButton: "Criar Primeira Loja",
				emptyTitle: "Nenhuma loja de cosméticos criada ainda",
				emptyDesc: "Cole sua lista de cosméticos ou envie um arquivo .txt/.csv para organizar seu catálogo com IA.",
				wizardTitle: "Criar Nova Loja de Cosméticos",
				wizardSubtitle: "Importe produtos de beleza, escolha fotos em alta definição e publique sua vitrine.",
				editHeaderLabel: "Editar Loja de Cosméticos",
				nameLabel: "Nome da Loja *",
				namePlaceholder: "Ex: Botanica Glow Beauty",
				subtitlePlaceholder: "Ex: Skincare Botânico, Maquiagem & Perfumaria",
				experienceLabel: "Texto sobre a marca",
				experiencePlaceholder: "Apresente os ativos naturais, fórmulas veganas e rituais de beleza...",
				pastePlaceholder: "Cole aqui sua lista de produtos de beleza (categorias, produtos, descrições e preços em R$)...",
				samplePasteText: `Botanica Glow - Beleza & Skincare

SKINCARE
Serum Vitamina C 15% Antioxidante - R$ 139,00
Gota Hidratante Acido Hialuronico - R$ 118,00

MAQUIAGEM
Batom Matte Veludo Carmim - R$ 72,00
Pincel Kabuki Cerdas Macias - R$ 64,00

PERFUMES E UNHAS
Perfume Flor de Laranjeira 50ml - R$ 289,00
Esmalte Gel Rosa Nude - R$ 34,00`,
				itemSingular: "produto",
				itemPlural: "produtos",
				addItemButton: "Adicionar produto nesta categoria",
				newItemDefaultName: "Novo Cosmético",
				ctaLabel: "Adicionar ao carrinho",
				modalCtaLabel: "Adicionar ao carrinho",
				cartLabel: "Carrinho",
				cartTitle: "Seu Carrinho",
				emptyCartText: "Seu carrinho está vazio. Adicione seus produtos favoritos de beleza!",
				clearCartLabel: "Limpar carrinho",
				checkoutButtonLabel: "Finalizar compra",
				viewAllCta: "Ver Catálogo de Beleza",
				viewCartCta: "Ver Carrinho",
				heroKicker: "Beleza Botânica & Skincare",
				searchPlaceholder: "Buscar sérum, batom, perfume, creme...",
				emptyFilterText: "Nenhum cosmético encontrado para este filtro ou termo de busca.",
				reviewPlaceholder: "Conte sua experiência com este produto...",
				fallbackDesc: "Fórmula de alta performance dermatologicamente testada.",
				popularFilterLabel: "Mais Vendidos",
				specialtyFilterLabel: "Fórmula Exclusiva",
				popularBadgeLabel: "Best-seller",
				specialtyBadgeLabel: "Exclusivo",
				publishButtonLabel: "Publicar Loja (mesmo sem fotos)",
				publishedStatusLabel: "Loja publicada",
				publicUrlPrefix: "/cardapio/",
				aiDomainInstruction: "loja de cosméticos, maquiagem, skincare e perfumaria"
			}
		}
	};
	STORE_TYPES.food, STORE_TYPES.roupas, STORE_TYPES.joias, STORE_TYPES.petshop, STORE_TYPES.cosmeticos;
	var VALID_STORE_TYPES = [
		"food",
		"roupas",
		"joias",
		"petshop",
		"cosmeticos"
	];
	function resolveStoreType(raw) {
		if (typeof raw === "string" && VALID_STORE_TYPES.includes(raw)) return raw;
		return "food";
	}
	function getStoreConfig(raw) {
		return STORE_TYPES[resolveStoreType(raw)];
	}
	function resolveStoreVisualModel(rawStoreType, modelId) {
		const cfg = getStoreConfig(rawStoreType);
		if (!cfg.isStore || cfg.visualModels.length === 0) return null;
		if (modelId) {
			const found = cfg.visualModels.find((m) => m.id === modelId);
			if (found) return found;
		}
		return cfg.visualModels[0];
	}
	var FOOD_THEME_DEFAULTS = {
		japones: {
			bg: "#0f0f11",
			card: "#1a1a1e",
			text: "#f5f5f4",
			accent: "#d4af37"
		},
		brasileiro: {
			bg: "#0b1f16",
			card: "#1c2a22",
			text: "#f6f4ec",
			accent: "#facc15"
		},
		arabe: {
			bg: "#1a1510",
			card: "#2e1f18",
			text: "#f7efe5",
			accent: "#d97736"
		},
		neutro: {
			bg: "#faf9f6",
			card: "#ffffff",
			text: "#1a1a1a",
			accent: "#1a1a1a"
		},
		"bar-hamburgueria": {
			bg: "#0a0a0a",
			card: "#171717",
			text: "#fafafa",
			accent: "#ff5a1f"
		}
	};
	function getDefaultThemeColors(rawStoreType, themeModel, visualModelId, neutralAccent) {
		const storeVisual = resolveStoreVisualModel(rawStoreType, visualModelId);
		if (storeVisual) return {
			bg: storeVisual.bg,
			card: storeVisual.card,
			text: storeVisual.text,
			accent: storeVisual.accent
		};
		const key = themeModel && FOOD_THEME_DEFAULTS[themeModel] ? themeModel : "japones";
		const base = FOOD_THEME_DEFAULTS[key];
		if (key === "neutro" && neutralAccent && /^#[0-9a-fA-F]{3,8}$/.test(neutralAccent)) return {
			...base,
			accent: neutralAccent
		};
		return { ...base };
	}
	// shared/themeColors.ts
	function normalizeHex(raw) {
		if (typeof raw !== "string") return null;
		const trimmed = raw.trim();
		if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
		if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
			const r = trimmed[1];
			const g = trimmed[2];
			const b = trimmed[3];
			return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
		}
		if (/^#[0-9a-fA-F]{8}$/.test(trimmed)) return `#${trimmed.slice(1, 7).toLowerCase()}`;
		return null;
	}
	function hexToRgb(hex) {
		const norm = normalizeHex(hex);
		if (!norm) return null;
		const intVal = parseInt(norm.slice(1), 16);
		return {
			r: intVal >> 16 & 255,
			g: intVal >> 8 & 255,
			b: intVal & 255
		};
	}
	function rgbToHex(r, g, b) {
		const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
		return "#" + [
			clamp(r),
			clamp(g),
			clamp(b)
		].map((v) => v.toString(16).padStart(2, "0")).join("");
	}
	function hexToRgba(hex, alpha, fallback = "rgba(0,0,0,0.5)") {
		const rgb = hexToRgb(hex);
		if (!rgb) return fallback;
		const a = Math.max(0, Math.min(1, alpha));
		return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Number(a.toFixed(3))})`;
	}
	function mixHex(hexA, hexB, weightB) {
		const a = hexToRgb(hexA);
		const b = hexToRgb(hexB);
		if (!a || !b) return normalizeHex(hexA) || "#141414";
		const t = Math.max(0, Math.min(1, weightB));
		return rgbToHex(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
	}
	function linearizeChannel(channel255) {
		const s = channel255 / 255;
		return s <= .03928 ? s / 12.92 : Math.pow((s + .055) / 1.055, 2.4);
	}
	function getRelativeLuminance(hex) {
		const rgb = hexToRgb(hex);
		if (!rgb) return 0;
		return .2126 * linearizeChannel(rgb.r) + .7152 * linearizeChannel(rgb.g) + .0722 * linearizeChannel(rgb.b);
	}
	function getContrastRatio(hexA, hexB) {
		const lumA = getRelativeLuminance(hexA);
		const lumB = getRelativeLuminance(hexB);
		const lighter = Math.max(lumA, lumB);
		const darker = Math.min(lumA, lumB);
		return (lighter + .05) / (darker + .05);
	}
	function isLightColor(hex) {
		return getRelativeLuminance(hex) > .34;
	}
	function getReadableOnColor(bgHex) {
		const norm = normalizeHex(bgHex) || "#141414";
		const darkCandidate = "#141414";
		const deepDarkCandidate = "#0b0b0d";
		const lightCandidate = "#ffffff";
		const darkRatio = getContrastRatio(darkCandidate, norm);
		if (darkRatio >= getContrastRatio(lightCandidate, norm)) return darkRatio >= 4.5 ? darkCandidate : deepDarkCandidate;
		return lightCandidate;
	}
	/**
	* Ajusta uma cor de texto (ou destaque usado como texto) preservando o matiz
	* até atingir pelo menos `minRatio` contra `bgHex` (e opcionalmente `cardHex`).
	*/
	function ensureReadableText(preferredHex, bgHex, minRatio = 4.5, cardHex) {
		const normText = normalizeHex(preferredHex) || "#141414";
		const normBg = normalizeHex(bgHex) || "#ffffff";
		const normCard = cardHex ? normalizeHex(cardHex) || normBg : normBg;
		const passesBoth = (candidate) => getContrastRatio(candidate, normBg) >= minRatio && getContrastRatio(candidate, normCard) >= minRatio;
		if (passesBoth(normText)) return normText;
		const targetAnchor = isLightColor(normBg) && isLightColor(normCard) ? "#0a0a0c" : "#ffffff";
		for (let step = 1; step <= 20; step += 1) {
			const candidate = mixHex(normText, targetAnchor, step / 20);
			if (passesBoth(candidate)) return candidate;
		}
		return Math.min(getContrastRatio("#141414", normBg), getContrastRatio("#141414", normCard)) >= Math.min(getContrastRatio("#ffffff", normBg), getContrastRatio("#ffffff", normCard)) ? "#141414" : "#ffffff";
	}
	/**
	* Gera uma cor secundária (muted) mantendo contraste >= 4.5:1 contra fundo e card.
	*/
	function deriveMutedColor(textHex, bgHex, cardHex) {
		const normText = ensureReadableText(textHex, bgHex, 4.5, cardHex);
		const normBg = normalizeHex(bgHex) || "#ffffff";
		const normCard = normalizeHex(cardHex) || normBg;
		for (let w = .34; w >= .04; w -= .04) {
			const candidate = mixHex(normText, normBg, w);
			if (getContrastRatio(candidate, normBg) >= 4.6 && getContrastRatio(candidate, normCard) >= 4.6) return candidate;
		}
		return normText;
	}
	/**
	* Gera dinamicamente o padrão SVG de fundo dos cards usando a cor --accent atual
	* e respeitando a opacidade menor (0.10 a 0.18) nos temas claros.
	*/
	function buildDynamicCardPattern(storeType, themeModel, accentHex, isLight) {
		const color = normalizeHex(accentHex) || "#d4af37";
		const stroke = encodeURIComponent(color);
		const opacity = isLight ? "0.13" : "0.095";
		if (storeType === "roupas") return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 14C16 12.2 14.5 11 16 9.8C17.4 8.7 19.2 10 18.2 11.7L16 14Z'/%3E%3Cpath d='M16 14L6 21.5H26L16 14Z'/%3E%3Cpath d='M42 40C42 38.2 40.5 37 42 35.8C43.4 34.7 45.2 36 44.2 37.7L42 40Z'/%3E%3Cpath d='M42 40L32 47.5H52L42 40Z'/%3E%3Cpath d='M4 32H26 M30 14H52' stroke-dasharray='3 3'/%3E%3Cpath d='M28 4V26 M28 32V52' stroke-dasharray='3 3'/%3E%3C/g%3E%3C/svg%3E")`;
		if (storeType === "joias") return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 6H24L29 13L18 26L7 13L12 6Z'/%3E%3Cpath d='M7 13H29 M12 6L15 13L18 26L21 13L24 6 M15 13L18 6L21 13'/%3E%3Cpath d='M40 30L42 35.5L47.5 37.5L42 39.5L40 45L38 39.5L32.5 37.5L38 35.5Z'/%3E%3Cpath d='M40 9L41.2 12L44 13L41.2 14L40 17L38.8 14L36 13L38.8 12Z'/%3E%3Cpath d='M12 36L13 38.5L15.5 39.5L13 40.5L12 43L11 40.5L8.5 39.5L11 38.5Z'/%3E%3C/g%3E%3C/svg%3E")`;
		if (storeType === "petshop") return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='10' cy='14' r='1.7'/%3E%3Ccircle cx='14.5' cy='10.5' r='1.7'/%3E%3Ccircle cx='19.5' cy='10.5' r='1.7'/%3E%3Ccircle cx='24' cy='14' r='1.7'/%3E%3Cpath d='M12.5 21C12.5 18 14.5 16.2 17 16.2C19.5 16.2 21.5 18 21.5 21C21.5 23.2 19.6 24.4 17 24.4C14.4 24.4 12.5 23.2 12.5 21Z'/%3E%3Cpath d='M34.5 15C33 15 32 13.8 32 12.4C32 11 33.2 10 34.5 10C35.8 10 36.8 10.9 37 12H45C45.2 10.9 46.2 10 47.5 10C48.8 10 50 11 50 12.4C50 13.8 49 15 47.5 15C49 15 50 16.2 50 17.6C50 19 48.8 20 47.5 20C46.2 20 45.2 19.1 45 18H37C36.8 19.1 35.8 20 34.5 20C33.2 20 32 19 32 17.6C32 16.2 33 15 34.5 15Z'/%3E%3Cpath d='M8.5 41C7 41 6 39.8 6 38.4C6 37 7.2 36 8.5 36C9.8 36 10.8 36.9 11 38H19C19.2 36.9 20.2 36 21.5 36C22.8 36 24 37 24 38.4C24 39.8 23 41 21.5 41C23 41 24 42.2 24 43.6C24 45 22.8 46 21.5 46C20.2 46 19.2 45.1 19 44H11C10.8 45.1 9.8 46 8.5 46C7.2 46 6 45 6 43.6C6 42.2 7 41 8.5 41Z'/%3E%3Ccircle cx='35' cy='40' r='1.7'/%3E%3Ccircle cx='39.5' cy='36.5' r='1.7'/%3E%3Ccircle cx='44.5' cy='36.5' r='1.7'/%3E%3Ccircle cx='49' cy='40' r='1.7'/%3E%3Cpath d='M37.5 47C37.5 44 39.5 42.2 42 42.2C44.5 42.2 46.5 44 46.5 47C46.5 49.2 44.6 50.4 42 50.4C39.4 50.4 37.5 49.2 37.5 47Z'/%3E%3C/g%3E%3C/svg%3E")`;
		if (storeType === "cosmeticos") return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 7C14 7 20 14.5 20 19A6 6 0 1 1 8 19C8 14.5 14 7 14 7Z'/%3E%3Cpath d='M38 28C38 28 43 34.5 43 38.5A5 5 0 1 1 33 38.5C33 34.5 38 28 38 28Z'/%3E%3Cpath d='M32 20C32 12.5 37.5 7 45 7C45 14.5 39.5 20 32 20Z'/%3E%3Cline x1='32' y1='20' x2='41' y2='11'/%3E%3Cpath d='M8 44C8 37.5 13 32.5 19.5 32.5C19.5 39 14.5 44 8 44Z'/%3E%3Cline x1='8' y1='44' x2='16' y2='36'/%3E%3C/g%3E%3C/svg%3E")`;
		if (themeModel === "brasileiro") return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M7 25Q15 16 24 8 M11 21Q7 15 9 10 M15 17Q12 11 15 7 M19 13Q17 8 20 6 M12 21Q18 22 22 18 M16 17Q22 17 25 13 M20 13Q24 12 26 9'/%3E%3Cpath d='M28 42Q35 34 42 26 M32 37Q28 31 30 27 M36 33Q33 27 36 24 M33 37Q39 38 43 35 M37 33Q42 33 44 30'/%3E%3Cpath d='M38 6L41 10L38 14L35 10Z M7 39Q11 33 15 37Q11 43 7 39Z'/%3E%3C/g%3E%3C/svg%3E")`;
		if (themeModel === "arabe") return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'%3E%3Cpath d='M18 0L22 14L36 18L22 22L18 36L14 22L0 18L14 14Z' fill='none' stroke='${stroke}' stroke-opacity='${opacity}'/%3E%3C/svg%3E")`;
		if (themeModel === "neutro") return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${isLight ? "0.12" : "0.09"}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 0L40 20L20 40L0 20Z M20 8Q25 15 32 20Q25 25 20 32Q15 25 8 20Q15 15 20 8Z M0 6L6 0 M34 0L40 6 M40 34L34 40 M6 40L0 34'/%3E%3Ccircle cx='20' cy='20' r='2.5'/%3E%3C/g%3E%3C/svg%3E")`;
		if (themeModel === "bar-hamburgueria") return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 5L13.8 10.2L19 12L13.8 13.8L12 19L10.2 13.8L5 12L10.2 10.2Z'/%3E%3Cpath d='M37 5L31.5 12.5L35.5 12.5L34.5 19L40.5 11.2L36.5 11.2Z'/%3E%3Cpath d='M12 29C14.5 32 16.5 34.2 16.5 37A4.5 4.5 0 1 1 7.5 37C7.5 34.5 9.2 32.8 10.2 31.2C10.4 33 11.4 33.6 12 29Z'/%3E%3Cpath d='M36 29.2L37.8 30.8L40.2 30.2L40.8 32.6L42.8 34.2L41.8 36.4L42.8 38.6L40.8 40.2L40.2 42.4L37.8 41.8L36 43.2L34.2 41.8L31.8 42.4L31.2 40.2L29.2 38.6L30.2 36.4L29.2 34.2L31.2 32.6L31.8 30.2L34.2 30.8Z'/%3E%3Ccircle cx='36' cy='36.2' r='3'/%3E%3C/g%3E%3C/svg%3E")`;
		return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='24' viewBox='0 0 40 24'%3E%3Cpath d='M-0.3 16.0A20 20 0 0 1 16.2 24.2 M-0.3 21.5A14.5 14.5 0 0 1 8.7 24.4 M23.8 24.2A20 20 0 0 1 40.3 16.0 M31.3 24.4A14.5 14.5 0 0 1 40.3 21.5 M1.7 15.9A20 20 0 0 1 38.3 15.9 M7.2 17.2A14.5 14.5 0 0 1 32.8 17.2 M12.0 19.9A9 9 0 0 1 28.0 19.9 M15.8 -0.3A20 20 0 0 1 18.3 3.9 M7.5 -0.4A14.5 14.5 0 0 1 12.8 5.2 M-0.5 3.0A9 9 0 0 1 8.0 7.9 M21.7 3.9A20 20 0 0 1 24.2 -0.3 M27.2 5.2A14.5 14.5 0 0 1 32.5 -0.4 M32.0 7.9A9 9 0 0 1 40.5 3.0' fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round'/%3E%3C/svg%3E")`;
	}
	// client/components/MenuPreviewRenderer.tsx
	/**
	* /client/components/MenuPreviewRenderer.tsx
	* Renderizador interativo de alta fidelidade no React que espelha os 5 modelos Handlebars
	* com topo fixo unificado (glassmorphism), luz glow nos cards, bordas gradiente 1px,
	* fundos radiais com ruído, mídia arredondada com máscara e Hero com texturas orgânicas.
	*/
	function getFoodCardBadges(item) {
		const badges = [];
		if (item.vegetariano === true) badges.push("Vegetariano");
		if (item.picante === true) badges.push("Picante");
		if (item.sem_gluten === true) badges.push("Sem glúten");
		if (item.alcoolico === true || isAlcoholicItem(`${item.nome} ${item.descricao || ""}`)) badges.push("+18");
		const serveN = Math.round(Number(item.serve_pessoas));
		if (Number.isFinite(serveN) && serveN >= 1 && serveN <= 50) badges.push(`Serve ${serveN}`);
		return badges;
	}
	function DoodleLayer({ doodles, palette, className, isLight = false, accent, preserveOpacity = false }) {
		if (!doodles.length) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className,
			"aria-hidden": "true",
			children: doodles.map((d) => {
				const effectiveOpacity = preserveOpacity ? d.opacity : isLight ? Math.min(.18, Math.max(.1, Number((d.opacity * .34).toFixed(2)))) : d.opacity;
				const effectiveColor = isLight ? accent || palette.primary : palette[d.tone] || palette.primary;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					className: `mf-doodle-svg mf-doodle-zone-${d.zone}`,
					viewBox: d.viewBox,
					fill: "none",
					stroke: "currentColor",
					strokeWidth: d.strokeWidth,
					strokeLinecap: "round",
					strokeLinejoin: "round",
					style: {
						color: effectiveColor,
						width: `${d.sizePx}px`,
						height: `${d.sizePx}px`,
						top: d.top,
						right: d.right,
						bottom: d.bottom,
						left: d.left,
						opacity: effectiveOpacity,
						transform: d.rotateDeg !== 0 ? `rotate(${d.rotateDeg}deg)` : void 0
					},
					children: d.primitives.map((p, idx) => {
						if (p.tag === "path") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: p.d }, idx);
						if (p.tag === "circle") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: p.cx,
							cy: p.cy,
							r: p.r
						}, idx);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: p.x1,
							y1: p.y1,
							x2: p.x2,
							y2: p.y2
						}, idx);
					})
				}, d.id);
			})
		});
	}
	function CategoryIcon({ iconKey }) {
		switch (iconKey) {
			case "hanger": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				width: "24",
				height: "24",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.5,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 10c0-1.6-1.4-2.5 0-3.8 1.2-1.1 2.8.1 2.2 1.6L12 10Z" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 10 3.2 16.4A1.2 1.2 0 0 0 3.9 18.5h16.2a1.2 1.2 0 0 0 .7-2.1L12 10Z" })]
			});
			case "diamond": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				width: "24",
				height: "24",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.5,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6.5 4h11l4 5.5L12 20 2.5 9.5 6.5 4Z" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2.5 9.5h19" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6.5 4 9 9.5 12 20l3-10.5L17.5 4" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9 9.5 12 4l3 5.5" })
				]
			});
			case "paw": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				width: "24",
				height: "24",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.5,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "6.2",
						cy: "9.5",
						r: "1.7"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "10",
						cy: "5.8",
						r: "1.7"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "14.2",
						cy: "5.8",
						r: "1.7"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "18",
						cy: "9.5",
						r: "1.7"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7.2 16.3c0-2.6 2.1-4.3 4.8-4.3s4.8 1.7 4.8 4.3c0 2.1-2 3.2-4.8 3.2s-4.8-1.1-4.8-3.2Z" })
				]
			});
			case "lipstick": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				width: "24",
				height: "24",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.5,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "8.2",
						y: "13.5",
						width: "7.6",
						height: "7.5",
						rx: "1"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9.4 9.5h5.2v4H9.4v-4Z" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10.2 9.5V4.8L13.8 3v6.5" })
				]
			});
			case "flame": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flame, { className: "w-4 h-4" });
			case "snowflake": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Snowflake, { className: "w-4 h-4" });
			case "wine": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wine, { className: "w-4 h-4" });
			case "beef": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beef, { className: "w-4 h-4" });
			case "leaf": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Leaf, { className: "w-4 h-4" });
			case "cake": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cake, { className: "w-4 h-4" });
			default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Utensils, { className: "w-4 h-4" });
		}
	}
	function ItalicSecondWord({ text, accentColor }) {
		const parts = text.trim().split(/\s+/);
		if (parts.length < 2) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: text });
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			parts[0],
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", {
				style: {
					fontStyle: "italic",
					color: accentColor,
					fontWeight: 600
				},
				children: parts[1]
			}),
			parts.length > 2 ? ` ${parts.slice(2).join(" ")}` : ""
		] });
	}
	var NOISE_SVG_DATA = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.11'/%3E%3C/svg%3E")`;
	var LIGHT_NOISE_SVG_DATA = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E")`;
	var ARABESQUE_SVG_DATA = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23d4a338' stroke-opacity='0.14' stroke-width='1'%3E%3Cpath d='M32 0L40 24L64 32L40 40L32 64L24 40L0 32L24 24Z'/%3E%3Ccircle cx='32' cy='32' r='10'/%3E%3C/g%3E%3C/svg%3E")`;
	var HERO_TEXTURE_BY_THEME = {
		japones: "/src/assets/images/hero_texture_slate_1797042164488.jpg",
		brasileiro: "/src/assets/images/hero_texture_wood_1797042165682.jpg",
		arabe: "/src/assets/images/hero_texture_terracotta_1797042165590.jpg",
		neutro: "/src/assets/images/hero_texture_travertine_1797042166256.jpg",
		"bar-hamburgueria": "/src/assets/images/hero_texture_concrete_1797042166987.jpg"
	};
	var CLOTHING_COLOR_MAP = {
		preto: "#18181b",
		preta: "#18181b",
		branco: "#f8fafc",
		branca: "#f8fafc",
		"off-white": "#f3efe6",
		"off white": "#f3efe6",
		champagne: "#e8dcc4",
		creme: "#f5eedc",
		cru: "#e7decb",
		areia: "#d8c7ad",
		bege: "#d5bfa3",
		nude: "#d9b59e",
		caqui: "#b5a27a",
		caramelo: "#9c5a2c",
		marrom: "#6b4226",
		chocolate: "#4a2c20",
		terracota: "#c06244",
		tomate: "#e2452b",
		vermelho: "#c62828",
		vermelha: "#c62828",
		vinho: "#6b1d2f",
		bordo: "#6b1d2f",
		rosa: "#e68fa3",
		rose: "#b8566b",
		pink: "#db2777",
		lilas: "#c4b5fd",
		roxo: "#6d28d9",
		azul: "#2563eb",
		"azul marinho": "#1e293b",
		marinho: "#1e293b",
		celeste: "#7dd3fc",
		jeans: "#3b5998",
		turquesa: "#14a6a0",
		verde: "#2f6f4e",
		oliva: "#556b2f",
		militar: "#4b5320",
		menta: "#99f6e4",
		amarelo: "#eab308",
		mostarda: "#ca8a04",
		laranja: "#ea580c",
		cinza: "#71717a",
		grafite: "#3f3f46",
		prata: "#cbd5e1",
		dourado: "#d4af37",
		ouro: "#d4af37"
	};
	function resolveColorSwatchHex(colorName) {
		const raw = (colorName || "").trim();
		if (/^#[0-9a-fA-F]{3,8}$/.test(raw)) return raw;
		return CLOTHING_COLOR_MAP[raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim()] || "#9ca3af";
	}
	var SKIN_TYPE_LABELS = {
		oleosa: "Pele oleosa",
		seca: "Pele seca",
		mista: "Pele mista"
	};
	function MenuPreviewRenderer({ menu, publicMode = false, exampleMode = false, staticExportMode = false, thumbMap, largeMap, ratingsSummary, heroTextureOverride, onMenuUpdated, onBackToDashboard, onExitExample, onEditMenu, onOpenSelfHost, onTrackItemOpen, onTrackAddToCart }) {
		const isEdgeToEdge = publicMode || exampleMode || staticExportMode;
		const storeType = resolveStoreType(menu.store_type);
		const storeConfig = getStoreConfig(storeType);
		const isStore = storeConfig.isStore;
		const isPetShop = storeType === "petshop";
		const isRoupas = storeType === "roupas";
		const isJoias = storeType === "joias";
		const isCosmeticos = storeType === "cosmeticos";
		const cartStorageKey = `cart:${menu.id}`;
		const initialStoreModel = isStore ? resolveStoreVisualModel(storeType, menu.visual_model) : null;
		const [activeTheme, setActiveTheme] = (0, import_react.useState)(initialStoreModel ? initialStoreModel.baseTheme : menu.modelo_tema);
		const [activeStoreModelId, setActiveStoreModelId] = (0, import_react.useState)(initialStoreModel ? initialStoreModel.id : "");
		const [neutralAccent, setNeutralAccent] = (0, import_react.useState)(menu.cor_destaque || "#1a1a1a");
		const [liveThemeOverride, setLiveThemeOverride] = (0, import_react.useState)(menu.theme);
		const [themeDrawerOpen, setThemeDrawerOpen] = (0, import_react.useState)(false);
		const [savingTheme, setSavingTheme] = (0, import_react.useState)(false);
		const [viewportMode, setViewportMode] = (0, import_react.useState)("desktop");
		const [simulatedTier, setSimulatedTier] = (0, import_react.useState)("auto");
		const [publishModalOpen, setPublishModalOpen] = (0, import_react.useState)(false);
		const [publishing, setPublishing] = (0, import_react.useState)(false);
		const [unpublishing, setUnpublishing] = (0, import_react.useState)(false);
		const [publishError, setPublishError] = (0, import_react.useState)(null);
		const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
		const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
		const [filterMode, setFilterMode] = (0, import_react.useState)("all");
		const [petTargetFilter, setPetTargetFilter] = (0, import_react.useState)("todos");
		const [cosmeticSkinFilter, setCosmeticSkinFilter] = (0, import_react.useState)("todos");
		const [cosmeticToneFilter, setCosmeticToneFilter] = (0, import_react.useState)("todos");
		const [comandaOpen, setComandaOpen] = (0, import_react.useState)(false);
		const [checkoutOpen, setCheckoutOpen] = (0, import_react.useState)(false);
		const [itemQuantities, setItemQuantities] = (0, import_react.useState)({});
		const [comandaItems, setComandaItems] = (0, import_react.useState)({});
		const [cartMeta, setCartMeta] = (0, import_react.useState)({});
		const [selectedSize, setSelectedSize] = (0, import_react.useState)("");
		const [selectedColor, setSelectedColor] = (0, import_react.useState)("");
		const [giftWrapSelected, setGiftWrapSelected] = (0, import_react.useState)(false);
		const [cartHydrated, setCartHydrated] = (0, import_react.useState)(false);
		const [reviewVersion, setReviewVersion] = (0, import_react.useState)(0);
		const reviewsEnabled = staticExportMode ? false : typeof menu.reviewsEnabled === "boolean" ? menu.reviewsEnabled : typeof menu.reviews_enabled === "number" ? menu.reviews_enabled !== 0 : true;
		const [selectedModalItem, setSelectedModalItem] = (0, import_react.useState)(null);
		const [selectedStars, setSelectedStars] = (0, import_react.useState)(0);
		const [reviewComment, setReviewComment] = (0, import_react.useState)("");
		const [reviewError, setReviewError] = (0, import_react.useState)("");
		const [submittingReview, setSubmittingReview] = (0, import_react.useState)(false);
		const [localSummary, setLocalSummary] = (0, import_react.useState)(ratingsSummary ?? {
			items: {},
			hasSummaryDoc: false
		});
		const [modalComments, setModalComments] = (0, import_react.useState)([]);
		const [modalCommentsCursor, setModalCommentsCursor] = (0, import_react.useState)(null);
		const [modalCommentsHasMore, setModalCommentsHasMore] = (0, import_react.useState)(false);
		const [modalCommentsLoading, setModalCommentsLoading] = (0, import_react.useState)(false);
		const [localRatedMap, setLocalRatedMap] = (0, import_react.useState)({});
		const [exampleReviews, setExampleReviews] = (0, import_react.useState)({});
		const [loadedThumbMap, setLoadedThumbMap] = (0, import_react.useState)({});
		const [modalLargePhoto, setModalLargePhoto] = (0, import_react.useState)(null);
		const { authReady, acctUser, isAuthenticated } = useAuthStub();
		const isLocalMenu = !staticExportMode && !exampleMode && authReady && isAuthenticated && Boolean(acctUser) && typeof menu.id === "string";
		const isLocalReviewsActive = !staticExportMode && !exampleMode && Boolean(menu.slug);
		const effectiveThumbMap = (0, import_react.useMemo)(() => thumbMap && Object.keys(thumbMap).length > 0 ? thumbMap : loadedThumbMap, [thumbMap, loadedThumbMap]);
		const hasFsPhotoItems = (0, import_react.useMemo)(() => menu.categorias.some((c) => (c.itens || []).some((it) => isFsPhotoRef(it.imagem_url))), [menu.categorias]);
		(0, import_react.useEffect)(() => {
			if (staticExportMode || exampleMode || thumbMap !== void 0 || !hasFsPhotoItems || !menu.slug) return;
			let cancelled = false;
			getSiteThumbnailsCached(menu.slug).then((map) => {
				if (!cancelled) setLoadedThumbMap(map);
			});
			return () => {
				cancelled = true;
			};
		}, [
			staticExportMode,
			exampleMode,
			thumbMap,
			hasFsPhotoItems,
			menu.slug
		]);
		(0, import_react.useEffect)(() => {
			if (!selectedModalItem) {
				setModalLargePhoto(null);
				return;
			}
			const rawUrl = selectedModalItem.item.imagem_url;
			if (staticExportMode) {
				if (isFsPhotoRef(rawUrl)) {
					const refId = sanitizePhotoDocId(getFsPhotoItemId(rawUrl) || "");
					setModalLargePhoto(refId && largeMap ? largeMap[refId] || null : null);
				} else setModalLargePhoto(rawUrl || null);
				return;
			}
			if (exampleMode || !menu.slug) {
				setModalLargePhoto(null);
				return;
			}
			if (!isFsPhotoRef(rawUrl)) {
				setModalLargePhoto(null);
				return;
			}
			const refId = getFsPhotoItemId(rawUrl);
			if (!refId) {
				setModalLargePhoto(null);
				return;
			}
			let cancelled = false;
			setModalLargePhoto(null);
			getLargePhotoCached(menu.slug, refId).then((dataUrl) => {
				if (!cancelled && dataUrl) setModalLargePhoto(dataUrl);
			});
			return () => {
				cancelled = true;
			};
		}, [
			selectedModalItem,
			menu.slug,
			staticExportMode,
			exampleMode,
			largeMap
		]);
		function resolveCardImageSrc(item) {
			if (!item.imagem_url) return "";
			if (isFsPhotoRef(item.imagem_url)) {
				const refId = sanitizePhotoDocId(getFsPhotoItemId(item.imagem_url) || "");
				return refId ? effectiveThumbMap[refId] || "" : "";
			}
			if (staticExportMode) return item.imagem_url;
			return formatStockPhotoUrl(item.imagem_url, 360);
		}
		const containerRef = (0, import_react.useRef)(null);
		(0, import_react.useEffect)(() => {
			if (ratingsSummary) {
				setLocalSummary(ratingsSummary);
				return;
			}
			if (!isLocalReviewsActive || !reviewsEnabled || !menu.slug) {
				setLocalSummary({
					items: {},
					hasSummaryDoc: false
				});
				return;
			}
			let cancelled = false;
			getRatingsSummaryCached(menu.slug).then((summary) => {
				if (!cancelled) setLocalSummary(summary);
			});
			return () => {
				cancelled = true;
			};
		}, [
			ratingsSummary,
			isLocalReviewsActive,
			reviewsEnabled,
			menu.slug
		]);
		(0, import_react.useEffect)(() => {
			const resolved = isStore ? resolveStoreVisualModel(storeType, menu.visual_model) : null;
			setActiveTheme(resolved ? resolved.baseTheme : menu.modelo_tema);
			setActiveStoreModelId(resolved ? resolved.id : "");
			setNeutralAccent(menu.cor_destaque || "#1a1a1a");
			setLiveThemeOverride(menu.theme);
			setCheckoutOpen(false);
			setComandaOpen(false);
			setExampleReviews({});
			setPetTargetFilter("todos");
			setCosmeticSkinFilter("todos");
			setCosmeticToneFilter("todos");
			setCartHydrated(false);
			if (staticExportMode || exampleMode || !isStore || typeof window === "undefined") {
				setItemQuantities({});
				setComandaItems({});
				setCartMeta({});
				setCartHydrated(true);
				return;
			}
			try {
				const raw = window.localStorage.getItem(cartStorageKey);
				if (!raw) {
					setItemQuantities({});
					setComandaItems({});
					setCartMeta({});
					setCartHydrated(true);
					return;
				}
				const parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) {
					const nextQty = {};
					const nextItems = {};
					const nextMeta = {};
					for (const row of parsed) if (row && row.key && row.item && Number(row.qty) > 0) {
						nextQty[row.key] = Number(row.qty);
						nextItems[row.key] = row.item;
						if (row.baseItemId || row.tamanho || row.cor || row.embalagemPresente) nextMeta[row.key] = {
							baseItemId: row.baseItemId || row.key.split("__v_")[0],
							...row.tamanho ? { tamanho: row.tamanho } : {},
							...row.cor ? { cor: row.cor } : {},
							...row.embalagemPresente ? { embalagemPresente: true } : {},
							...typeof row.embalagemPresentePreco === "number" ? { embalagemPresentePreco: row.embalagemPresentePreco } : {}
						};
					}
					setItemQuantities(nextQty);
					setComandaItems(nextItems);
					setCartMeta(nextMeta);
				}
			} catch {
				setItemQuantities({});
				setComandaItems({});
				setCartMeta({});
			} finally {
				setCartHydrated(true);
			}
		}, [
			menu.id,
			menu.modelo_tema,
			menu.visual_model,
			menu.cor_destaque,
			menu.theme,
			isStore,
			storeType,
			cartStorageKey,
			exampleMode
		]);
		(0, import_react.useEffect)(() => {
			if (!selectedModalItem) return;
			const onKeyDown = (e) => {
				if (e.key === "Escape") setSelectedModalItem(null);
			};
			window.addEventListener("keydown", onKeyDown);
			return () => window.removeEventListener("keydown", onKeyDown);
		}, [selectedModalItem]);
		const doodleModeMap = (0, import_react.useMemo)(() => {
			const map = /* @__PURE__ */ new Map();
			menu.categorias.forEach((cat, catIdx) => {
				cat.itens.forEach((item, itemIdx) => {
					const itemId = String(item.id ?? `${menu.slug}-${catIdx}-${itemIdx}`);
					map.set(itemId, getDoodleMode(itemId));
				});
			});
			return map;
		}, [menu.slug, menu.categorias]);
		const activeStoreModel = (0, import_react.useMemo)(() => isStore ? resolveStoreVisualModel(storeType, activeStoreModelId) : null, [
			isStore,
			storeType,
			activeStoreModelId
		]);
		const baseThemeDefaults = (0, import_react.useMemo)(() => getDefaultThemeColors(storeType, activeTheme, activeStoreModel?.id, neutralAccent), [
			storeType,
			activeTheme,
			activeStoreModel?.id,
			neutralAccent
		]);
		const resolvedColors = (0, import_react.useMemo)(() => ({
			bg: liveThemeOverride?.bg || baseThemeDefaults.bg,
			card: liveThemeOverride?.card || baseThemeDefaults.card,
			text: liveThemeOverride?.text || baseThemeDefaults.text,
			accent: liveThemeOverride?.accent || baseThemeDefaults.accent
		}), [liveThemeOverride, baseThemeDefaults]);
		const hasCustomTheme = Boolean(liveThemeOverride && (liveThemeOverride.bg || liveThemeOverride.card || liveThemeOverride.text || liveThemeOverride.accent));
		const isLightTheme = isLightColor(resolvedColors.bg);
		const isLightCard = isLightColor(resolvedColors.card);
		const safeText = ensureReadableText(resolvedColors.text, resolvedColors.bg, 4.5, resolvedColors.card);
		const safeMuted = deriveMutedColor(safeText, resolvedColors.bg, resolvedColors.card);
		const accentText = getReadableOnColor(resolvedColors.accent);
		const safeAccentOnBg = ensureReadableText(resolvedColors.accent, resolvedColors.bg, 4.5);
		const safeAccentOnCard = ensureReadableText(resolvedColors.accent, resolvedColors.card, 4.5);
		const theme = (0, import_react.useMemo)(() => {
			if (activeStoreModel) return {
				id: activeStoreModel.baseTheme,
				name: activeStoreModel.name,
				subtitle: activeStoreModel.subtitle,
				bg: resolvedColors.bg,
				card: resolvedColors.card,
				accent: resolvedColors.accent,
				text: safeText,
				muted: safeMuted,
				fontDisplay: activeStoreModel.fontDisplay,
				fontBody: activeStoreModel.fontBody
			};
			return {
				...THEME_CATALOG[activeTheme] || THEME_CATALOG.japones,
				bg: resolvedColors.bg,
				card: resolvedColors.card,
				accent: resolvedColors.accent,
				text: safeText,
				muted: safeMuted
			};
		}, [
			activeStoreModel,
			activeTheme,
			resolvedColors,
			safeText,
			safeMuted
		]);
		const borderColor = isLightTheme ? hexToRgba(safeText, .1) : "rgba(255,255,255,0.1)";
		const accentBorder = hexToRgba(resolvedColors.accent, isLightTheme ? .28 : .36);
		const palette = (0, import_react.useMemo)(() => {
			if (liveThemeOverride?.accent) return {
				primary: resolvedColors.accent,
				secondary: mixHex(resolvedColors.accent, safeText, .2),
				tertiary: mixHex(resolvedColors.accent, resolvedColors.bg, .24)
			};
			if (activeStoreModel) return {
				primary: resolvedColors.accent,
				secondary: activeStoreModel.secondary,
				tertiary: activeStoreModel.tertiary
			};
			if (activeTheme === "japones") return {
				primary: "#f5cd47",
				secondary: "#e88ca5",
				tertiary: "#5eead4"
			};
			if (activeTheme === "brasileiro") return {
				primary: "#fde047",
				secondary: "#4ade80",
				tertiary: "#fb923c"
			};
			if (activeTheme === "arabe") return {
				primary: "#f58b3c",
				secondary: "#38bdf8",
				tertiary: "#eab308"
			};
			if (activeTheme === "bar-hamburgueria") return {
				primary: "#ff6b2c",
				secondary: "#fbbf24",
				tertiary: "#38bdf8"
			};
			return {
				primary: resolvedColors.accent,
				secondary: "#689f86",
				tertiary: "#9d7fe6"
			};
		}, [
			liveThemeOverride?.accent,
			activeStoreModel,
			activeTheme,
			resolvedColors.accent,
			resolvedColors.bg,
			safeText
		]);
		const dynamicCardPattern = (0, import_react.useMemo)(() => buildDynamicCardPattern(storeType, activeTheme, resolvedColors.accent, isLightTheme), [
			storeType,
			activeTheme,
			resolvedColors.accent,
			isLightTheme
		]);
		const themeVars = (0, import_react.useMemo)(() => {
			const softLightShadow = `0 8px 24px ${hexToRgba(resolvedColors.accent, .18)}`;
			const softLightShadowHover = `0 12px 30px ${hexToRgba(resolvedColors.accent, .25)}`;
			const darkGlow = `0 4px 20px rgba(0, 0, 0, 0.34), 0 0 16px ${hexToRgba(resolvedColors.accent, .2)}`;
			const darkGlowHover = `0 8px 28px rgba(0, 0, 0, 0.42), 0 0 26px ${hexToRgba(resolvedColors.accent, .34)}`;
			return {
				["--bg"]: resolvedColors.bg,
				["--card"]: resolvedColors.card,
				["--text"]: safeText,
				["--accent"]: resolvedColors.accent,
				["--pv-card-bg"]: resolvedColors.card,
				["--pv-glow"]: isLightTheme ? softLightShadow : darkGlow,
				["--pv-glow-hover"]: isLightTheme ? softLightShadowHover : darkGlowHover,
				["--pv-grad-start"]: hexToRgba(resolvedColors.accent, isLightTheme ? .34 : .55),
				["--pv-grad-mid"]: isLightTheme ? hexToRgba(safeText, .08) : "rgba(255, 255, 255, 0.12)",
				["--pv-grad-end"]: hexToRgba(resolvedColors.accent, isLightTheme ? .18 : .26),
				["--pv-btn-glow"]: isLightTheme ? softLightShadow : `0 0 16px ${hexToRgba(resolvedColors.accent, .36)}`,
				["--pv-btn-glow-hover"]: isLightTheme ? softLightShadowHover : `0 0 24px ${hexToRgba(resolvedColors.accent, .58)}`
			};
		}, [
			resolvedColors,
			safeText,
			isLightTheme
		]);
		const containerBackgroundStyle = (0, import_react.useMemo)(() => {
			if (isLightTheme) return {
				backgroundColor: "var(--bg)",
				backgroundImage: `${LIGHT_NOISE_SVG_DATA}, radial-gradient(ellipse 85% 55% at 12% 8%, ${hexToRgba(resolvedColors.accent, .09)} 0%, transparent 62%), radial-gradient(ellipse 75% 50% at 88% 22%, ${hexToRgba(resolvedColors.card, .65)} 0%, transparent 58%), linear-gradient(170deg, ${resolvedColors.bg} 0%, ${resolvedColors.bg} 100%)`,
				backgroundSize: "160px 160px, auto, auto, auto"
			};
			if (hasCustomTheme || activeStoreModel) return {
				backgroundColor: "var(--bg)",
				backgroundImage: `${NOISE_SVG_DATA}, radial-gradient(ellipse 80% 55% at 15% 10%, ${hexToRgba(resolvedColors.accent, .1)} 0%, transparent 60%), radial-gradient(ellipse 70% 50% at 88% 35%, ${hexToRgba(palette.secondary, .08)} 0%, transparent 55%), linear-gradient(170deg, ${resolvedColors.bg} 0%, ${resolvedColors.bg} 100%)`,
				backgroundSize: "180px 180px, auto, auto, auto"
			};
			if (activeTheme === "japones") return {
				backgroundColor: "var(--bg)",
				backgroundImage: `${NOISE_SVG_DATA}, radial-gradient(ellipse 80% 55% at 15% 10%, rgba(212, 175, 55, 0.09) 0%, transparent 60%), radial-gradient(ellipse 70% 50% at 88% 35%, rgba(232, 140, 165, 0.07) 0%, transparent 55%), radial-gradient(circle at top left, #201c26 0%, #0f0f11 55%, #070709 100%)`,
				backgroundSize: "180px 180px, auto, auto, auto"
			};
			if (activeTheme === "brasileiro") return {
				backgroundColor: "var(--bg)",
				backgroundImage: `${NOISE_SVG_DATA}, radial-gradient(ellipse 80% 55% at 15% 12%, rgba(74, 222, 128, 0.1) 0%, transparent 58%), radial-gradient(ellipse 70% 50% at 88% 36%, rgba(250, 204, 21, 0.08) 0%, transparent 56%), radial-gradient(circle at top left, #1a2e24 0%, #0a1c14 55%, #050e0a 100%)`,
				backgroundSize: "180px 180px, auto, auto, auto"
			};
			if (activeTheme === "arabe") return {
				backgroundColor: "var(--bg)",
				backgroundImage: `${NOISE_SVG_DATA}, radial-gradient(ellipse 80% 55% at 14% 10%, rgba(217, 119, 54, 0.1) 0%, transparent 58%), radial-gradient(ellipse 70% 50% at 88% 36%, rgba(56, 189, 248, 0.06) 0%, transparent 56%), radial-gradient(circle at top left, #342a1f 0%, #2c241b 55%, #17120d 100%)`,
				backgroundSize: "180px 180px, auto, auto, auto"
			};
			return {
				backgroundColor: "var(--bg)",
				backgroundImage: `${NOISE_SVG_DATA}, radial-gradient(ellipse 80% 55% at 14% 10%, rgba(255, 90, 31, 0.1) 0%, transparent 58%), radial-gradient(ellipse 70% 50% at 88% 36%, rgba(251, 191, 36, 0.07) 0%, transparent 56%), radial-gradient(circle at top left, #24130d 0%, #0a0a0a 55%, #050505 100%), linear-gradient(335deg, rgba(255,255,255,0.02) 23px, transparent 23px), linear-gradient(155deg, rgba(255,255,255,0.02) 23px, transparent 23px)`,
				backgroundSize: "180px 180px, auto, auto, auto, 58px 58px, 58px 58px"
			};
		}, [
			isLightTheme,
			hasCustomTheme,
			activeStoreModel,
			activeTheme,
			resolvedColors.bg,
			resolvedColors.card,
			resolvedColors.accent,
			palette.secondary
		]);
		const heroBackgroundStyle = (0, import_react.useMemo)(() => {
			const tex = heroTextureOverride || (activeStoreModel ? activeStoreModel.heroTextureUrl : HERO_TEXTURE_BY_THEME[activeTheme]);
			if (isLightTheme) return {
				backgroundImage: `linear-gradient(to bottom, ${hexToRgba(resolvedColors.bg, .56)} 0%, ${hexToRgba(resolvedColors.bg, .86)} 62%, ${resolvedColors.bg} 100%), url('${tex}')`,
				backgroundSize: "cover",
				backgroundPosition: "center"
			};
			if (!activeStoreModel && activeTheme === "arabe" && !hasCustomTheme) return {
				backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.24) 0%, rgba(44, 36, 27, 0.72) 62%, ${resolvedColors.bg} 100%), ${ARABESQUE_SVG_DATA}, url('${tex}')`,
				backgroundSize: "auto, 64px 64px, cover",
				backgroundPosition: "center"
			};
			return {
				backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.26) 0%, ${hexToRgba(resolvedColors.bg, .72)} 62%, ${resolvedColors.bg} 100%), url('${tex}')`,
				backgroundSize: "cover",
				backgroundPosition: "center"
			};
		}, [
			heroTextureOverride,
			activeStoreModel,
			activeTheme,
			isLightTheme,
			hasCustomTheme,
			resolvedColors.bg
		]);
		const totals = (0, import_react.useMemo)(() => {
			let total = 0;
			let popular = 0;
			let specialty = 0;
			for (const cat of menu.categorias) for (const item of cat.itens) {
				total += 1;
				if (item.mais_pedido) popular += 1;
				if (item.especialidade) specialty += 1;
			}
			return {
				total,
				popular,
				specialty
			};
		}, [menu]);
		const petUniquePhotoAllowedIds = (0, import_react.useMemo)(() => {
			const allowed = /* @__PURE__ */ new Set();
			if (!isPetShop) return allowed;
			const usedUrls = /* @__PURE__ */ new Set();
			menu.categorias.forEach((cat, origCatIdx) => {
				cat.itens.forEach((item, origItemIdx) => {
					const itemId = String(item.id ?? `${menu.slug}-${origCatIdx}-${origItemIdx}`);
					const rawUrl = (item.imagem_url || "").trim();
					if (!rawUrl || menu.modo_imagem === "none") return;
					if (usedUrls.has(rawUrl)) return;
					usedUrls.add(rawUrl);
					allowed.add(itemId);
				});
			});
			return allowed;
		}, [
			isPetShop,
			menu.categorias,
			menu.slug,
			menu.modo_imagem
		]);
		const cosmeticFilterOptions = (0, import_react.useMemo)(() => {
			if (!isCosmeticos) return {
				skinTypes: [],
				tones: []
			};
			const skinSet = /* @__PURE__ */ new Set();
			const toneSet = /* @__PURE__ */ new Set();
			menu.categorias.forEach((cat) => {
				cat.itens.forEach((item) => {
					const s = (item.tipo_pele || "").trim().toLowerCase();
					if (s === "oleosa" || s === "seca" || s === "mista") skinSet.add(s);
					const t = (item.tom || "").trim();
					if (t) toneSet.add(t);
				});
			});
			return {
				skinTypes: [
					"oleosa",
					"seca",
					"mista"
				].filter((s) => skinSet.has(s)),
				tones: Array.from(toneSet)
			};
		}, [isCosmeticos, menu.categorias]);
		const hasCosmeticFilters = isCosmeticos && (cosmeticFilterOptions.skinTypes.length > 0 || cosmeticFilterOptions.tones.length > 0);
		const filteredCategories = (0, import_react.useMemo)(() => {
			const q = searchQuery.trim().toLowerCase();
			return menu.categorias.map((cat, origCatIdx) => {
				const items = cat.itens.map((item, origItemIdx) => ({
					item,
					itemId: String(item.id ?? `${menu.slug}-${origCatIdx}-${origItemIdx}`),
					origCatIdx,
					origItemIdx
				})).filter(({ item }) => {
					const matchesFilter = isPetShop ? petTargetFilter === "todos" || item.para === petTargetFilter : hasCosmeticFilters ? (cosmeticSkinFilter === "todos" || (item.tipo_pele || "").trim().toLowerCase() === cosmeticSkinFilter) && (cosmeticToneFilter === "todos" || (item.tom || "").trim().toLowerCase() === cosmeticToneFilter.toLowerCase()) : filterMode === "all" || filterMode === "popular" && Boolean(item.mais_pedido) || filterMode === "specialty" && Boolean(item.especialidade);
					const matchesSearch = !q || item.nome.toLowerCase().includes(q) || (item.descricao || "").toLowerCase().includes(q) || cat.nome.toLowerCase().includes(q);
					return matchesFilter && matchesSearch;
				});
				const effectiveCount = simulatedTier === "auto" ? cat.itens.length : simulatedTier === "large" ? 6 : simulatedTier === "medium" ? 18 : 35;
				return {
					...cat,
					origCatIdx,
					filteredItems: items,
					scale: getAdaptiveScale(effectiveCount)
				};
			}).filter((c) => c.filteredItems.length > 0);
		}, [
			menu.categorias,
			menu.slug,
			searchQuery,
			filterMode,
			petTargetFilter,
			isPetShop,
			hasCosmeticFilters,
			cosmeticSkinFilter,
			cosmeticToneFilter,
			simulatedTier
		]);
		const comanda = (0, import_react.useMemo)(() => Object.entries(itemQuantities).filter(([, qty]) => qty > 0).map(([key, qty]) => {
			const meta = cartMeta[key];
			return {
				key,
				item: comandaItems[key],
				qty,
				baseItemId: meta?.baseItemId || key.split("__v_")[0],
				...meta?.tamanho ? { tamanho: meta.tamanho } : {},
				...meta?.cor ? { cor: meta.cor } : {},
				...meta?.embalagemPresente ? { embalagemPresente: true } : {},
				...typeof meta?.embalagemPresentePreco === "number" ? { embalagemPresentePreco: meta.embalagemPresentePreco } : {}
			};
		}).filter((entry) => Boolean(entry.item)), [
			itemQuantities,
			comandaItems,
			cartMeta
		]);
		const comandaTotalQty = comanda.reduce((sum, entry) => sum + entry.qty, 0);
		const comandaTotalPrice = comanda.reduce((sum, entry) => {
			return sum + (entry.item.preco + (entry.embalagemPresente ? entry.embalagemPresentePreco || 0 : 0)) * entry.qty;
		}, 0);
		function getTotalQtyForBaseItem(baseItemId) {
			let sum = 0;
			for (const entry of comanda) if (entry.baseItemId === baseItemId || entry.key === baseItemId) sum += entry.qty;
			return sum;
		}
		(0, import_react.useEffect)(() => {
			if (staticExportMode || exampleMode || !isStore || !cartHydrated || typeof window === "undefined") return;
			try {
				if (comanda.length === 0) window.localStorage.removeItem(cartStorageKey);
				else window.localStorage.setItem(cartStorageKey, JSON.stringify(comanda));
			} catch {}
		}, [
			exampleMode,
			isStore,
			cartHydrated,
			comanda,
			cartStorageKey
		]);
		function changeItemQty(itemId, item, delta, variant) {
			const hasVariant = Boolean(variant?.tamanho || variant?.cor || variant?.embalagemPresente);
			const lineKey = hasVariant ? `${itemId}__v_${[
				variant?.tamanho ? `t=${variant.tamanho}` : "",
				variant?.cor ? `c=${variant.cor}` : "",
				variant?.embalagemPresente ? `g=${variant.embalagemPresentePreco || 0}` : ""
			].filter(Boolean).join("|")}` : itemId;
			if (delta > 0) {
				setComandaItems((prev) => prev[lineKey] ? prev : {
					...prev,
					[lineKey]: item
				});
				if (hasVariant) setCartMeta((prev) => ({
					...prev,
					[lineKey]: {
						baseItemId: itemId,
						...variant?.tamanho ? { tamanho: variant.tamanho } : {},
						...variant?.cor ? { cor: variant.cor } : {},
						...variant?.embalagemPresente ? { embalagemPresente: true } : {},
						...typeof variant?.embalagemPresentePreco === "number" ? { embalagemPresentePreco: variant.embalagemPresentePreco } : {}
					}
				}));
			}
			setItemQuantities((prev) => {
				const nextQty = (prev[lineKey] || 0) + delta;
				if (nextQty <= 0) {
					if (!(lineKey in prev)) return prev;
					const copy = { ...prev };
					delete copy[lineKey];
					setCartMeta((prevMeta) => {
						if (!(lineKey in prevMeta)) return prevMeta;
						const mCopy = { ...prevMeta };
						delete mCopy[lineKey];
						return mCopy;
					});
					return copy;
				}
				return {
					...prev,
					[lineKey]: nextQty
				};
			});
		}
		function removeItemFromCart(itemId) {
			setItemQuantities((prev) => {
				if (!(itemId in prev)) return prev;
				const copy = { ...prev };
				delete copy[itemId];
				return copy;
			});
			setCartMeta((prev) => {
				if (!(itemId in prev)) return prev;
				const copy = { ...prev };
				delete copy[itemId];
				return copy;
			});
		}
		function clearCart() {
			setItemQuantities({});
			setComandaItems({});
			setCartMeta({});
			if (!exampleMode && isStore && typeof window !== "undefined") try {
				window.localStorage.removeItem(cartStorageKey);
			} catch {}
		}
		function updateQty(key, delta) {
			if (!comandaItems[key]) return;
			setItemQuantities((prev) => {
				const nextQty = (prev[key] || 0) + delta;
				if (nextQty <= 0) {
					if (!(key in prev)) return prev;
					const copy = { ...prev };
					delete copy[key];
					setCartMeta((prevMeta) => {
						if (!(key in prevMeta)) return prevMeta;
						const mCopy = { ...prevMeta };
						delete mCopy[key];
						return mCopy;
					});
					return copy;
				}
				return {
					...prev,
					[key]: nextQty
				};
			});
		}
		async function handleExportZipFromPreview() {
			try {
				let res;
				if (typeof menu.id === "string") res = await fetch("/api/export/zip", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ menu })
				});
				else {
					const token = getSessionToken();
					res = await fetch(`/api/menus/${menu.id}/export-zip`, { headers: token ? { Authorization: `Bearer ${token}` } : void 0 });
				}
				if (!res.ok) return;
				const blob = await res.blob();
				const url = URL.createObjectURL(blob);
				const a = document.createElement("a");
				a.href = url;
				a.download = `${menu.slug}-codigo.zip`;
				document.body.appendChild(a);
				a.click();
				a.remove();
				URL.revokeObjectURL(url);
			} catch {}
		}
		async function handleOneClickPublish() {
			setPublishing(true);
			setPublishError(null);
			setPublishModalOpen(true);
			try {
				const updated = isLocalMenu && acctUser ? await publishMenuStub(acctUser.uid, String(menu.id)) : (await api.updateMenu(Number(menu.id), { publicado: true })).menu;
				onMenuUpdated?.(updated);
			} catch (err) {
				setPublishError(err instanceof Error ? err.message : "Erro ao publicar o site.");
			} finally {
				setPublishing(false);
			}
		}
		async function handleUnpublishFromPreview() {
			setUnpublishing(true);
			setPublishError(null);
			try {
				const updated = isLocalMenu && acctUser ? await unpublishMenuStub(acctUser.uid, String(menu.id)) : (await api.updateMenu(Number(menu.id), { publicado: false })).menu;
				onMenuUpdated?.(updated);
				setPublishModalOpen(false);
			} catch (err) {
				setPublishError(err instanceof Error ? err.message : "Erro ao despublicar o site.");
			} finally {
				setUnpublishing(false);
			}
		}
		async function handleSaveCustomTheme(nextOverrides) {
			setSavingTheme(true);
			try {
				const payload = {
					modelo_tema: activeStoreModel ? activeStoreModel.baseTheme : activeTheme,
					visual_model: activeStoreModel ? activeStoreModel.id : "",
					cor_destaque: nextOverrides?.accent || baseThemeDefaults.accent,
					theme: nextOverrides ?? null
				};
				const updated = isLocalMenu && acctUser ? await updateMenuStub(acctUser.uid, String(menu.id), payload) : (await api.updateMenu(Number(menu.id), payload)).menu;
				setLiveThemeOverride(updated.theme);
				onMenuUpdated?.(updated);
			} finally {
				setSavingTheme(false);
			}
		}
		function getSavedReview(itemId) {
			if (exampleMode) return exampleReviews[itemId] || null;
			const safeItemId = sanitizeReviewItemId(itemId);
			const sessionSaved = localRatedMap[safeItemId];
			if (sessionSaved) return {
				stars: sessionSaved.nota,
				comment: sessionSaved.comentario,
				dateLabel: "Agora"
			};
			if (isLocalReviewsActive && menu.slug) {
				const fromLocal = getLocalSubmittedReview(menu.slug, safeItemId);
				if (fromLocal) return {
					stars: fromLocal.nota,
					comment: fromLocal.comentario
				};
				return null;
			}
			try {
				if (typeof window === "undefined" || window.localStorage.getItem(`reviewed_${itemId}`) !== "true") return null;
				const raw = window.localStorage.getItem(`review_data_${itemId}`);
				return raw ? JSON.parse(raw) : {
					stars: 5,
					comment: "",
					dateLabel: "Agora"
				};
			} catch {
				return null;
			}
		}
		function getItemRatingInfo(itemId) {
			if (isLocalReviewsActive) {
				const safeItemId = sanitizeReviewItemId(itemId);
				const agg = localSummary.items[safeItemId];
				const saved = getSavedReview(itemId);
				if (agg && agg.contagem > 0) {
					const avg = Number((agg.soma / agg.contagem).toFixed(1));
					return {
						hasRatings: true,
						average: avg,
						averageFormatted: formatRatingValue(avg),
						count: agg.contagem,
						reviews: [],
						saved
					};
				}
				return {
					hasRatings: false,
					average: 0,
					averageFormatted: "",
					count: 0,
					reviews: [],
					saved
				};
			}
			const saved = getSavedReview(itemId);
			return {
				...summarizeRealReviews(saved ? [{
					author: "Você",
					stars: Number(saved.stars || 5),
					comment: String(saved.comment || "").trim(),
					dateLabel: saved.dateLabel || "Agora"
				}] : []),
				saved
			};
		}
		async function loadModalComments(itemId, cursor = null, append = false) {
			if (!isLocalReviewsActive || !reviewsEnabled || !menu.slug) return;
			setModalCommentsLoading(true);
			try {
				const page = await listItemReviewsPage({
					slug: menu.slug,
					itemId,
					pageSize: 10,
					cursor
				});
				setModalComments((prev) => {
					if (!append) return page.items;
					const seen = new Set(prev.map((p) => `${p.source}:${p.id}`));
					return [...prev, ...page.items.filter((it) => !seen.has(`${it.source}:${it.id}`))];
				});
				setModalCommentsCursor(page.lastCursor);
				setModalCommentsHasMore(page.hasMore);
			} catch {
				if (!append) {
					setModalComments([]);
					setModalCommentsHasMore(false);
				}
			} finally {
				setModalCommentsLoading(false);
			}
		}
		function openItemModal(params) {
			const saved = getSavedReview(params.itemId);
			setSelectedStars(saved ? Number(saved.stars || 5) : 0);
			setReviewComment(saved ? saved.comment || "" : "");
			setReviewError("");
			setModalComments([]);
			setModalCommentsCursor(null);
			setModalCommentsHasMore(false);
			setSelectedSize("");
			setSelectedColor("");
			setGiftWrapSelected(false);
			setSelectedModalItem(params);
			if (isLocalReviewsActive && reviewsEnabled && menu.slug) loadModalComments(params.itemId, null, false);
			if (publicMode && !exampleMode) onTrackItemOpen?.(params.itemId);
		}
		async function handleSubmitReview() {
			if (!selectedModalItem || submittingReview) return;
			if (getSavedReview(selectedModalItem.itemId)) return;
			if (selectedStars < 1) {
				setReviewError("Selecione de 1 a 5 estrelas antes de enviar.");
				return;
			}
			const cleanComment = reviewComment.trim().slice(0, 500);
			if (exampleMode) {
				setExampleReviews((prev) => ({
					...prev,
					[selectedModalItem.itemId]: {
						stars: selectedStars,
						comment: cleanComment,
						dateLabel: "Agora (exemplo)"
					}
				}));
				setReviewError("");
				setReviewVersion((v) => v + 1);
				return;
			}
			if (isLocalReviewsActive && menu.slug) {
				setSubmittingReview(true);
				setReviewError("");
				try {
					const result = await submitSiteItemReview({
						slug: menu.slug,
						itemId: selectedModalItem.itemId,
						nota: selectedStars,
						comentario: cleanComment
					});
					const safeItemId = sanitizeReviewItemId(selectedModalItem.itemId);
					setLocalRatedMap((prev) => ({
						...prev,
						[safeItemId]: {
							nota: result.nota,
							comentario: result.comentario
						}
					}));
					setLocalSummary((prev) => {
						const oldEntry = prev.items[safeItemId] ?? {
							soma: 0,
							contagem: 0
						};
						return {
							hasSummaryDoc: true,
							items: {
								...prev.items,
								[safeItemId]: {
									soma: oldEntry.soma + result.nota,
									contagem: oldEntry.contagem + 1
								}
							}
						};
					});
					setModalComments((prev) => [{
						id: result.reviewId,
						itemId: safeItemId,
						uid: result.uid,
						nota: result.nota,
						comentario: result.comentario,
						createdAtMs: result.createdAtMs,
						dateLabel: "Agora",
						source: "sites",
						isLegacy: false
					}, ...prev.filter((c) => c.id !== result.reviewId)]);
					setReviewComment("");
					setReviewVersion((v) => v + 1);
				} catch (err) {
					const safeItemId = sanitizeReviewItemId(selectedModalItem.itemId);
					const alreadySaved = getLocalSubmittedReview(menu.slug, safeItemId);
					if (alreadySaved) setLocalRatedMap((prev) => ({
						...prev,
						[safeItemId]: {
							nota: alreadySaved.nota,
							comentario: alreadySaved.comentario
						}
					}));
					setReviewError(err instanceof Error ? err.message : "Não foi possível enviar a avaliação no momento.");
				} finally {
					setSubmittingReview(false);
				}
				return;
			}
			const payload = {
				stars: selectedStars,
				comment: cleanComment,
				dateLabel: "Agora"
			};
			try {
				window.localStorage.setItem(`reviewed_${selectedModalItem.itemId}`, "true");
				window.localStorage.setItem(`review_data_${selectedModalItem.itemId}`, JSON.stringify(payload));
			} catch {}
			setReviewError("");
			setReviewVersion((v) => v + 1);
		}
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: isEdgeToEdge ? "w-full min-h-screen" : "max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-5",
			children: [
				exampleMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sticky top-0 z-[60] h-9 px-4 bg-slate-900/95 backdrop-blur text-slate-100 text-xs flex items-center justify-center gap-2 border-b border-white/10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Exemplo, não é salvo." }), onExitExample && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onExitExample,
						className: "underline font-semibold text-white hover:text-slate-200 cursor-pointer",
						children: "Voltar"
					})]
				}),
				!isEdgeToEdge && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2.5",
						children: [
							onBackToDashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onBackToDashboard,
								className: "px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer whitespace-nowrap",
								children: "Voltar ao Painel"
							}),
							onEditMenu && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onEditMenu,
								className: "px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap",
								children: ["Editar ", isStore ? "Produtos & Fotos" : "Itens & Fotos"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleExportZipFromPreview,
								className: "inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileArchive, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Exportar ZIP" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: publishing || unpublishing,
								onClick: () => void handleOneClickPublish(),
								className: "inline-flex items-center gap-1.5 h-[36px] px-3.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap disabled:opacity-50",
								children: [publishing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : menu.publicado ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: publishing ? "Publicando..." : menu.publicado ? "Atualizar publicação" : "Publicar" })]
							}),
							onOpenSelfHost && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: onOpenSelfHost,
								className: "inline-flex items-center gap-1.5 h-[36px] px-3.5 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-50 border-[1.5px] border-slate-900 rounded-lg cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileArchive, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Publicar em outro lugar" })]
							}),
							Boolean(menu.publicado) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `/m/${menu.slug}`,
								target: "_blank",
								rel: "noreferrer",
								className: "inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Abrir" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: publishing || unpublishing,
								onClick: () => void handleUnpublishFromPreview(),
								className: "inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 border border-red-200 bg-white hover:bg-red-50 rounded-lg cursor-pointer whitespace-nowrap disabled:opacity-50",
								children: [unpublishing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Despublicar" })]
							})] })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-medium text-slate-600 flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Modelo visual:" }), isStore ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: activeStoreModel?.id || "",
									onChange: (e) => {
										const next = resolveStoreVisualModel(storeType, e.target.value);
										if (next) {
											setActiveStoreModelId(next.id);
											setActiveTheme(next.baseTheme);
										}
									},
									className: "border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-white",
									children: storeConfig.visualModels.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: m.id,
										children: m.name
									}, m.id))
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: activeTheme,
									onChange: (e) => setActiveTheme(e.target.value),
									className: "border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-white",
									children: Object.values(THEME_CATALOG).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: t.id,
										children: t.name
									}, t.id))
								})]
							}),
							!isStore && activeTheme === "neutro" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-medium text-slate-600 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Destaque:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "color",
									value: neutralAccent,
									onChange: (e) => setNeutralAccent(e.target.value),
									className: "w-7 h-7 rounded cursor-pointer border border-slate-200"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setThemeDrawerOpen(true),
								className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cores do site" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "text-xs font-medium text-slate-600 flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Escala adaptativa:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: simulatedTier,
									onChange: (e) => setSimulatedTier(e.target.value),
									className: "border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-white",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "auto",
											children: "Automática (por categoria)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "large",
											children: "Simular 1–10 itens (Grande)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "medium",
											children: "Simular 11–30 itens (Média)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "compact",
											children: "Simular >30 itens (Compacta)"
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setViewportMode("desktop"),
									className: `inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${viewportMode === "desktop" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Desktop" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setViewportMode("mobile"),
									className: `inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${viewportMode === "mobile" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mobile" })]
								})]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					ref: containerRef,
					className: `${isEdgeToEdge ? "relative w-full min-h-screen overflow-x-clip" : `relative mx-auto rounded-2xl overflow-x-clip border border-slate-300 shadow-sm transition-all ${viewportMode === "mobile" ? "max-w-[400px]" : "w-full"}`}${isLightTheme ? " mf-theme-light" : ""}`,
					style: {
						...containerBackgroundStyle,
						...themeVars,
						isolation: "isolate",
						clipPath: isEdgeToEdge ? void 0 : "inset(0 round 16px)",
						color: "var(--text)",
						fontFamily: theme.fontBody
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopoBackground, {
							accent: resolvedColors.accent,
							bg: resolvedColors.bg,
							isLight: isLightTheme
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: exampleMode ? "sticky top-9 z-50" : publicMode ? "sticky top-0 z-50" : "sticky top-0 z-50 rounded-t-2xl",
							style: {
								background: isLightTheme ? hexToRgba(resolvedColors.bg, .7) : hexToRgba(resolvedColors.bg, .74),
								backdropFilter: "blur(12px)",
								WebkitBackdropFilter: "blur(12px)",
								borderBottom: `1px solid ${accentBorder}`,
								boxShadow: isLightTheme ? `0 8px 24px ${hexToRgba(resolvedColors.accent, .12)}` : "0 8px 30px rgba(0, 0, 0, 0.32)"
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
								className: "px-4 sm:px-6 py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "max-w-[1000px] mx-auto flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xl sm:text-2xl font-bold whitespace-nowrap truncate",
										style: {
											fontFamily: theme.fontDisplay,
											color: isLightTheme ? safeAccentOnBg : theme.accent,
											textShadow: isLightTheme ? "none" : "0 2px 12px rgba(0,0,0,0.7)"
										},
										children: !isStore && activeTheme === "japones" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItalicSecondWord, {
											text: menu.nome_restaurante,
											accentColor: safeText
										}) : menu.nome_restaurante
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setSearchOpen((v) => !v),
											className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap",
											style: {
												backgroundColor: isLightTheme ? hexToRgba(resolvedColors.card, .88) : "rgba(255, 255, 255, 0.06)",
												color: isLightTheme ? safeText : "#ffffff",
												border: `1px solid ${accentBorder}`
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Buscar" })]
										}), !staticExportMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setComandaOpen(true),
											className: "mf-preview-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap",
											style: {
												backgroundColor: "var(--accent)",
												color: accentText
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [
													storeConfig.texts.cartLabel,
													" (",
													comandaTotalQty,
													")"
												]
											})]
										})]
									})]
								}), searchOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "max-w-[1000px] mx-auto mt-2.5",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "search",
										value: searchQuery,
										onChange: (e) => setSearchQuery(e.target.value),
										placeholder: storeConfig.texts.searchPlaceholder,
										className: "w-full px-3.5 py-2.5 rounded-lg text-sm outline-none",
										style: {
											backgroundColor: isLightTheme ? resolvedColors.card : "rgba(15, 15, 18, 0.9)",
											color: "var(--text)",
											border: `1px solid ${accentBorder}`
										}
									})
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
								className: "px-4 sm:px-6 py-2 overflow-x-auto",
								style: { borderTop: `1px solid ${isLightTheme ? hexToRgba(safeText, .08) : "rgba(255, 255, 255, 0.08)"}` },
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "max-w-[1000px] mx-auto flex items-center gap-2",
									children: menu.categorias.map((cat, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: `#preview-cat-${idx}`,
										className: "whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors",
										style: {
											backgroundColor: isLightTheme ? hexToRgba(resolvedColors.card, .8) : "rgba(255, 255, 255, 0.04)",
											color: isLightTheme ? safeText : safeMuted,
											border: `1px solid ${isLightTheme ? borderColor : "rgba(255, 255, 255, 0.08)"}`
										},
										children: cat.nome
									}, `${cat.nome}-${idx}`))
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
							className: "relative z-[1] px-4 sm:px-6 py-12",
							style: {
								...heroBackgroundStyle,
								borderBottom: `1px solid ${accentBorder}`
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "max-w-[1000px] mx-auto",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold uppercase tracking-widest mb-2",
										style: {
											color: isLightTheme ? safeAccentOnBg : !hasCustomTheme && activeTheme === "arabe" ? "#d4a338" : safeAccentOnBg,
											textShadow: isLightTheme ? "none" : "0 2px 10px rgba(0, 0, 0, 0.85)",
											fontFamily: !isStore && activeTheme === "japones" ? "'Noto Serif JP', serif" : !isStore && activeTheme === "arabe" ? "'Amiri', serif" : void 0
										},
										children: isStore ? storeConfig.texts.heroKicker : activeTheme === "japones" ? "いらっしゃいませ · Izakaya Experience" : activeTheme === "arabe" ? "أهلاً وسهلاً · Hospitalidade & Tradição" : activeTheme === "brasileiro" ? "Sabores da Nossa Terra" : activeTheme === "bar-hamburgueria" ? "Smash · Chope Artesanal · Brasa" : "Cardápio Oficial"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-3xl sm:text-5xl font-bold leading-tight mb-2",
										style: {
											fontFamily: theme.fontDisplay,
											color: isLightTheme ? safeText : "#ffffff",
											textShadow: isLightTheme ? "none" : "0 4px 24px rgba(0, 0, 0, 0.85)"
										},
										children: !isStore && activeTheme === "japones" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItalicSecondWord, {
											text: menu.nome_restaurante,
											accentColor: safeAccentOnBg
										}) : menu.nome_restaurante
									}),
									menu.subtitulo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-base sm:text-lg mb-3",
										style: {
											color: isLightTheme ? safeText : safeAccentOnBg,
											fontFamily: theme.fontDisplay,
											fontStyle: !isStore && (activeTheme === "japones" || activeTheme === "brasileiro" || isLightTheme) ? "italic" : "normal",
											textShadow: isLightTheme ? "none" : "0 2px 12px rgba(0, 0, 0, 0.8)"
										},
										children: menu.subtitulo
									}),
									menu.descricao_experiencia && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm sm:text-base max-w-2xl mb-4",
										style: {
											color: isLightTheme ? safeMuted : "#e7e5e4",
											textShadow: isLightTheme ? "none" : "0 2px 10px rgba(0, 0, 0, 0.8)"
										},
										children: menu.descricao_experiencia
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-x-4 gap-y-1 text-xs mb-6",
										style: { color: isLightTheme ? safeMuted : "#d6d3d1" },
										children: [menu.endereco && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: menu.endereco }), menu.horario_funcionamento && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", menu.horario_funcionamento] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: "#preview-menu-start",
											className: "mf-preview-btn px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-center",
											style: {
												backgroundColor: "var(--accent)",
												color: accentText
											},
											children: storeConfig.texts.viewAllCta
										}), !staticExportMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setComandaOpen(true),
											className: "px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer backdrop-blur-sm",
											style: {
												backgroundColor: isLightTheme ? hexToRgba(resolvedColors.card, .9) : "rgba(0,0,0,0.45)",
												color: isLightTheme ? safeText : "#f5f5f4",
												border: `1px solid ${accentBorder}`
											},
											children: storeConfig.texts.viewCartCta
										})]
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							id: "preview-menu-start",
							className: "relative z-[1] max-w-[1000px] mx-auto px-4 sm:px-6 py-7 pb-16 overflow-visible",
							children: [
								isPetShop ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap items-center gap-2 mb-7",
									children: [
										{
											id: "todos",
											label: "Todos"
										},
										{
											id: "caes",
											label: "Cães"
										},
										{
											id: "gatos",
											label: "Gatos"
										},
										{
											id: "aves",
											label: "Aves"
										},
										{
											id: "peixes",
											label: "Peixes"
										}
									].map((chip) => {
										const active = petTargetFilter === chip.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setPetTargetFilter(chip.id),
											className: "h-[40px] min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center",
											style: {
												backgroundColor: active ? "var(--accent)" : resolvedColors.card,
												color: active ? accentText : safeMuted,
												border: `1px solid ${active ? resolvedColors.accent : borderColor}`
											},
											children: chip.label
										}, chip.id);
									})
								}) : hasCosmeticFilters ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2.5 mb-7",
									children: [cosmeticFilterOptions.skinTypes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-semibold mr-1",
												style: { color: safeMuted },
												children: "Tipo de pele:"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setCosmeticSkinFilter("todos");
													setCosmeticToneFilter("todos");
												},
												className: "h-[40px] min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center",
												style: {
													backgroundColor: cosmeticSkinFilter === "todos" && cosmeticToneFilter === "todos" ? "var(--accent)" : resolvedColors.card,
													color: cosmeticSkinFilter === "todos" && cosmeticToneFilter === "todos" ? accentText : safeMuted,
													border: `1px solid ${cosmeticSkinFilter === "todos" && cosmeticToneFilter === "todos" ? resolvedColors.accent : borderColor}`
												},
												children: "Todos"
											}),
											cosmeticFilterOptions.skinTypes.map((skin) => {
												const active = cosmeticSkinFilter === skin;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														setCosmeticSkinFilter(active ? "todos" : skin);
														setCosmeticToneFilter("todos");
													},
													className: "h-[40px] min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center",
													style: {
														backgroundColor: active ? "var(--accent)" : resolvedColors.card,
														color: active ? accentText : safeMuted,
														border: `1px solid ${active ? resolvedColors.accent : borderColor}`
													},
													children: SKIN_TYPE_LABELS[skin] || skin
												}, skin);
											})
										]
									}), cosmeticFilterOptions.tones.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-semibold mr-1",
												style: { color: safeMuted },
												children: "Tom:"
											}),
											cosmeticFilterOptions.skinTypes.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setCosmeticToneFilter("todos"),
												className: "h-[40px] min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center",
												style: {
													backgroundColor: cosmeticToneFilter === "todos" ? "var(--accent)" : resolvedColors.card,
													color: cosmeticToneFilter === "todos" ? accentText : safeMuted,
													border: `1px solid ${cosmeticToneFilter === "todos" ? resolvedColors.accent : borderColor}`
												},
												children: "Todos"
											}),
											cosmeticFilterOptions.tones.map((tone) => {
												const active = cosmeticToneFilter.toLowerCase() === tone.toLowerCase();
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => {
														setCosmeticToneFilter(active ? "todos" : tone);
														setCosmeticSkinFilter("todos");
													},
													className: "h-[40px] min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center",
													style: {
														backgroundColor: active ? "var(--accent)" : resolvedColors.card,
														color: active ? accentText : safeMuted,
														border: `1px solid ${active ? resolvedColors.accent : borderColor}`
													},
													children: tone
												}, tone);
											})
										]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 mb-7",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setFilterMode("all"),
											className: "px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors",
											style: {
												backgroundColor: filterMode === "all" ? "var(--accent)" : isLightTheme ? resolvedColors.card : "rgba(255, 255, 255, 0.04)",
												color: filterMode === "all" ? accentText : safeMuted,
												border: `1px solid ${filterMode === "all" ? resolvedColors.accent : borderColor}`
											},
											children: [
												"Todos (",
												totals.total,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setFilterMode("popular"),
											className: "px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors",
											style: {
												backgroundColor: filterMode === "popular" ? "var(--accent)" : isLightTheme ? resolvedColors.card : "rgba(255, 255, 255, 0.04)",
												color: filterMode === "popular" ? accentText : safeMuted,
												border: `1px solid ${filterMode === "popular" ? resolvedColors.accent : borderColor}`
											},
											children: [
												storeConfig.texts.popularFilterLabel,
												" (",
												totals.popular,
												")"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setFilterMode("specialty"),
											className: "px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors",
											style: {
												backgroundColor: filterMode === "specialty" ? "var(--accent)" : isLightTheme ? resolvedColors.card : "rgba(255, 255, 255, 0.04)",
												color: filterMode === "specialty" ? accentText : safeMuted,
												border: `1px solid ${filterMode === "specialty" ? resolvedColors.accent : borderColor}`
											},
											children: [
												storeConfig.texts.specialtyFilterLabel,
												" (",
												totals.specialty,
												")"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-11",
									children: [filteredCategories.map((cat, catIdx) => {
										const secAccent = catIdx % 3 === 1 ? palette.secondary : catIdx % 3 === 2 ? palette.tertiary : resolvedColors.accent;
										const catIconKey = isStore ? storeConfig.categoryIconKey : cat.icone;
										const catIconColor = isLightTheme ? safeAccentOnBg : isStore ? resolvedColors.accent : ensureReadableText(secAccent, resolvedColors.bg, 4.5);
										const sectionDoodles = getSectionDoodles({
											nome: cat.nome,
											icone: catIconKey,
											theme: activeTheme,
											sectionIndex: catIdx,
											storeType
										});
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
											id: `preview-cat-${catIdx}`,
											className: "relative z-[1] scroll-mt-32 overflow-visible",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoodleLayer, {
													doodles: sectionDoodles,
													palette,
													className: "mf-section-doodles",
													isLight: isLightTheme,
													accent: resolvedColors.accent,
													preserveOpacity: true
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "relative z-[1] flex items-center justify-between gap-4 pb-3 mb-3",
													style: { borderBottom: `1px solid ${hexToRgba(resolvedColors.accent, isLightTheme ? .25 : .34)}` },
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-3 min-w-0 flex-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: `${isStore ? "w-10 h-10" : "w-9 h-9"} rounded-lg flex items-center justify-center shrink-0`,
															style: {
																backgroundColor: isLightTheme ? resolvedColors.card : "rgba(255, 255, 255, 0.04)",
																color: catIconColor,
																border: `1px solid ${hexToRgba(resolvedColors.accent, isLightTheme ? .34 : .42)}`,
																boxShadow: isLightTheme ? `0 8px 24px ${hexToRgba(resolvedColors.accent, .18)}` : `0 4px 14px ${hexToRgba(catIconColor, .2)}`
															},
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryIcon, { iconKey: catIconKey })
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "min-w-0 flex-1",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
																className: "font-bold leading-snug",
																style: {
																	fontFamily: theme.fontDisplay,
																	fontSize: "clamp(1.25rem, 3vw, 1.75rem)",
																	textWrap: "balance",
																	color: "var(--text)",
																	textShadow: isLightTheme ? "none" : `0 2px 14px rgba(0, 0, 0, 0.8), 0 0 22px ${hexToRgba(resolvedColors.accent, .22)}`
																},
																children: cat.nome
															}), !isStore && cat.nome_traduzido && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "text-xs mt-0.5 tracking-wide",
																style: {
																	color: isLightTheme ? safeAccentOnBg : secAccent,
																	fontFamily: activeTheme === "japones" ? "'Noto Serif JP', serif" : activeTheme === "arabe" ? "'Amiri', serif" : void 0
																},
																children: cat.nome_traduzido
															})]
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-right shrink-0",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-xs font-mono tabular-nums whitespace-nowrap",
															style: { color: safeMuted },
															children: [
																cat.filteredItems.length,
																" ",
																storeConfig.texts.itemPlural
															]
														})
													})]
												}),
												cat.descricao && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "relative z-[1] text-sm mb-4 leading-relaxed",
													style: { color: theme.muted },
													children: cat.descricao
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: `relative z-[1] grid gap-5 overflow-visible ${viewportMode === "mobile" ? "grid-cols-1" : isPetShop ? "grid-cols-1 min-[720px]:grid-cols-2" : "grid-cols-1 md:grid-cols-2"}`,
													children: cat.filteredItems.map(({ item, itemId, origCatIdx, origItemIdx }, itemIdx) => {
														const showPhoto = Boolean(item.imagem_url && menu.modo_imagem !== "none");
														const showPlaceholder = !showPhoto && menu.modo_imagem === "all";
														const hasMediaBox = showPhoto || showPlaceholder;
														const cardAccent = liveThemeOverride?.accent ? resolvedColors.accent : itemIdx % 3 === 1 ? palette.secondary : itemIdx % 3 === 2 ? palette.tertiary : resolvedColors.accent;
														const cardPriceColor = ensureReadableText(cardAccent, resolvedColors.card, 4.5);
														const cardKey = `${itemId}-${origCatIdx}-${origItemIdx}`;
														const itemQty = isRoupas || isJoias ? getTotalQtyForBaseItem(itemId) : itemQuantities[itemId] || 0;
														const visibilityMode = doodleModeMap.get(itemId) ?? getDoodleMode(itemId);
														const itemDoodles = getItemDoodles({
															itemId,
															nome: item.nome,
															descricao: item.descricao,
															categoriaNome: cat.nome,
															icone: catIconKey,
															theme: activeTheme,
															itemIndex: itemIdx,
															visibilityMode,
															storeType
														});
														const ratingInfo = reviewsEnabled ? getItemRatingInfo(itemId) : null;
														const descText = formatDescriptionForScale(item.descricao, cat.scale.truncateDescription);
														if (isPetShop) {
															const petCardSrc = showPhoto && petUniquePhotoAllowedIds.has(itemId) ? resolveCardImageSrc(item) : "";
															const petDrawing = getPetShopDrawingDef({
																nome: item.nome,
																descricao: item.descricao,
																categoriaNome: cat.nome,
																seed: itemId
															});
															const portePesoLabel = (item.porte_peso || "").trim();
															return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
																onClick: () => openItemModal({
																	item,
																	itemId,
																	catIdx: origCatIdx,
																	itemIdx: origItemIdx,
																	catNome: cat.nome,
																	catIcon: catIconKey,
																	showPhoto: Boolean(petCardSrc),
																	cardAccent: cardPriceColor
																}),
																className: "mf-preview-card relative z-[1] cursor-pointer flex items-start gap-3.5 p-4 overflow-visible",
																style: {
																	backgroundColor: "var(--card)",
																	border: `1px solid ${hexToRgba(resolvedColors.accent, .24)}`,
																	borderRadius: "16px",
																	["--pv-glow"]: `0 8px 24px ${hexToRgba(resolvedColors.accent, .18)}`,
																	["--pv-glow-hover"]: `0 12px 30px ${hexToRgba(resolvedColors.accent, .24)}`,
																	["--pv-grad-start"]: hexToRgba(resolvedColors.accent, .28),
																	["--pv-grad-mid"]: hexToRgba(palette.secondary, .08),
																	["--pv-grad-end"]: hexToRgba(resolvedColors.accent, .14)
																},
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoodleLayer, {
																		doodles: itemDoodles,
																		palette,
																		className: "mf-card-doodles",
																		isLight: isLightTheme,
																		accent: resolvedColors.accent,
																		preserveOpacity: true
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "relative z-[1] w-[72px] h-[72px] rounded-[12px] shrink-0 overflow-hidden flex items-center justify-center",
																		style: { backgroundColor: petCardSrc ? "transparent" : hexToRgba(resolvedColors.accent, .08) },
																		children: petCardSrc ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																			src: petCardSrc,
																			alt: item.nome,
																			loading: "lazy",
																			referrerPolicy: "no-referrer",
																			className: "w-full h-full object-cover block"
																		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
																			viewBox: petDrawing.viewBox,
																			fill: "none",
																			stroke: resolvedColors.accent,
																			strokeWidth: 2,
																			strokeLinecap: "round",
																			strokeLinejoin: "round",
																			className: "w-11 h-11",
																			"aria-hidden": "true",
																			children: petDrawing.primitives.map((p, idx) => {
																				if (p.tag === "path") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: p.d }, idx);
																				if (p.tag === "circle") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
																					cx: p.cx,
																					cy: p.cy,
																					r: p.r
																				}, idx);
																				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
																					x1: p.x1,
																					y1: p.y1,
																					x2: p.x2,
																					y2: p.y2
																				}, idx);
																			})
																		})
																	}),
																	/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: "relative z-[1] min-w-0 flex-1 flex flex-col gap-1.5",
																		children: [
																			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																				className: "flex items-start justify-between gap-2 min-w-0",
																				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
																					className: "text-[18px] font-bold leading-snug min-w-0",
																					style: {
																						fontFamily: theme.fontDisplay,
																						color: safeText
																					},
																					children: item.nome
																				}), portePesoLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																					className: "shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums",
																					style: {
																						backgroundColor: hexToRgba(resolvedColors.accent, .1),
																						color: safeAccentOnCard
																					},
																					children: portePesoLabel
																				})]
																			}),
																			item.descricao && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																				className: "text-[13px] truncate",
																				style: { color: safeMuted },
																				children: item.descricao
																			}),
																			reviewsEnabled && ratingInfo && ratingInfo.hasRatings && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																				className: "inline-flex items-center gap-1 text-xs tabular-nums",
																				style: { color: safeMuted },
																				children: [
																					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3.5 h-3.5 fill-[#fbbf24] text-[#fbbf24] shrink-0" }),
																					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																						className: "font-bold",
																						style: { color: safeText },
																						children: ratingInfo.averageFormatted
																					}),
																					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																						"(",
																						ratingInfo.count,
																						")"
																					] })
																				]
																			}),
																			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																				className: "text-[20px] font-bold tabular-nums leading-tight pt-0.5",
																				style: { color: cardPriceColor },
																				children: formatBRL(item.preco)
																			}),
																			!staticExportMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																				className: "flex items-center gap-2 pt-1 min-w-0",
																				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																					type: "button",
																					onClick: (e) => {
																						e.stopPropagation();
																						changeItemQty(itemId, item, 1);
																						if (publicMode && !exampleMode) onTrackAddToCart?.();
																					},
																					className: "mf-preview-btn flex-1 min-w-0 h-[44px] min-h-[44px] px-4 rounded-[10px] inline-flex items-center justify-center text-sm font-bold cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis",
																					style: {
																						backgroundColor: resolvedColors.accent,
																						color: accentText,
																						border: `1px solid ${resolvedColors.accent}`
																					},
																					children: "Adicionar ao carrinho"
																				}), itemQty > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																					className: "inline-flex items-center gap-1.5 flex-none",
																					onClick: (e) => e.stopPropagation(),
																					children: [
																						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																							type: "button",
																							"aria-label": `Diminuir quantidade de ${item.nome}`,
																							onClick: (e) => {
																								e.stopPropagation();
																								changeItemQty(itemId, item, -1);
																							},
																							className: "w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded-[10px] inline-flex items-center justify-center cursor-pointer",
																							style: {
																								backgroundColor: hexToRgba(resolvedColors.accent, .08),
																								border: `1.5px solid ${cardPriceColor}`,
																								color: cardPriceColor
																							},
																							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
																								className: "w-4 h-4",
																								strokeWidth: 2.5
																							})
																						}),
																						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																							className: "min-w-[20px] text-center text-base font-bold tabular-nums",
																							style: { color: safeText },
																							children: itemQty
																						}),
																						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																							type: "button",
																							"aria-label": `Aumentar quantidade de ${item.nome}`,
																							onClick: (e) => {
																								e.stopPropagation();
																								changeItemQty(itemId, item, 1);
																							},
																							className: "w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded-[10px] inline-flex items-center justify-center cursor-pointer",
																							style: {
																								backgroundColor: resolvedColors.accent,
																								border: `1px solid ${resolvedColors.accent}`,
																								color: accentText
																							},
																							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
																								className: "w-4 h-4",
																								strokeWidth: 2.5
																							})
																						})
																					]
																				})]
																			})
																		]
																	})
																]
															}, cardKey);
														}
														const cardMinHeight = cat.scale.tier === "large" ? hasMediaBox ? "158px" : "152px" : cat.scale.tier === "medium" ? hasMediaBox ? "136px" : "132px" : "118px";
														return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
															onClick: () => openItemModal({
																item,
																itemId,
																catIdx: origCatIdx,
																itemIdx: origItemIdx,
																catNome: cat.nome,
																catIcon: catIconKey,
																showPhoto,
																cardAccent: cardPriceColor
															}),
															className: "mf-preview-card relative z-[1] cursor-pointer flex items-stretch gap-0 p-0 overflow-visible",
															style: {
																minHeight: cardMinHeight,
																backgroundColor: "var(--card)",
																backdropFilter: "blur(12px)",
																WebkitBackdropFilter: "blur(12px)",
																border: isLightTheme ? `1px solid ${hexToRgba(resolvedColors.accent, .24)}` : `1px solid ${hexToRgba(cardAccent, .28)}`,
																borderRadius: !activeStoreModel && activeTheme === "bar-hamburgueria" ? "12px" : "16px",
																backgroundImage: dynamicCardPattern,
																backgroundRepeat: "repeat",
																["--pv-glow"]: isLightTheme ? `0 8px 24px ${hexToRgba(resolvedColors.accent, .18)}` : `0 4px 20px rgba(0, 0, 0, 0.34), 0 0 14px ${hexToRgba(cardAccent, .18)}`,
																["--pv-glow-hover"]: isLightTheme ? `0 12px 30px ${hexToRgba(resolvedColors.accent, .25)}` : `0 8px 28px rgba(0, 0, 0, 0.42), 0 0 24px ${hexToRgba(cardAccent, .3)}`,
																["--pv-grad-start"]: hexToRgba(cardAccent, isLightTheme ? .32 : .46),
																["--pv-grad-mid"]: hexToRgba(palette.secondary, isLightTheme ? .1 : .18),
																["--pv-grad-end"]: hexToRgba(cardAccent, isLightTheme ? .16 : .25)
															},
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoodleLayer, {
																	doodles: itemDoodles,
																	palette,
																	className: "mf-card-doodles",
																	isLight: isLightTheme,
																	accent: resolvedColors.accent,
																	preserveOpacity: true
																}),
																activeTheme === "bar-hamburgueria" && Boolean(item.mais_pedido) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "absolute -top-2 right-3 px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase rounded shadow-md z-20",
																	style: {
																		backgroundColor: "var(--accent)",
																		color: accentText,
																		fontFamily: theme.fontDisplay,
																		transform: "rotate(-3deg)"
																	},
																	children: storeConfig.texts.popularBadgeLabel
																}),
																hasMediaBox && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: `mf-preview-media relative z-[1] shrink-0 overflow-hidden flex items-center justify-center ${showPhoto ? "mf-media-photo" : "mf-media-placeholder"}`,
																	style: {
																		flex: "0 0 32%",
																		width: "32%",
																		alignSelf: "stretch",
																		borderRadius: activeTheme === "bar-hamburgueria" ? "11px 0 0 11px" : "15px 0 0 15px",
																		border: "none",
																		background: showPhoto ? "transparent" : isLightTheme ? `radial-gradient(circle at 30% 30%, ${mixHex(resolvedColors.card, resolvedColors.bg, .45)}, ${resolvedColors.bg} 84%)` : `radial-gradient(circle at 30% 30%, ${mixHex(resolvedColors.card, "#ffffff", .08)}, ${resolvedColors.bg} 84%)`,
																		color: isLightTheme ? safeAccentOnBg : resolvedColors.accent
																	},
																	children: showPhoto ? (() => {
																		const cardSrc = resolveCardImageSrc(item);
																		return cardSrc ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																			src: cardSrc,
																			alt: item.nome,
																			loading: "lazy",
																			referrerPolicy: "no-referrer",
																			className: "absolute inset-0 w-full h-full object-cover block"
																		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "w-full h-full flex items-center justify-center relative z-[2]",
																			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryIcon, { iconKey: catIconKey })
																		});
																	})() : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																		className: "w-full h-full flex items-center justify-center relative z-[2]",
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryIcon, { iconKey: catIconKey })
																	})
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																	className: "relative z-[1] min-w-0 flex flex-col justify-between gap-2.5",
																	style: {
																		flex: hasMediaBox ? "1 1 68%" : "1 1 100%",
																		padding: hasMediaBox ? cat.scale.tier === "compact" ? "12px 14px" : "15px 16px" : "20px"
																	},
																	children: [hasMediaBox ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
																			className: "font-bold leading-snug",
																			style: {
																				fontFamily: activeTheme === "bar-hamburgueria" ? "'Oswald', 'Bebas Neue', sans-serif" : theme.fontDisplay,
																				fontSize: `${cat.scale.titleFontPx}px`,
																				textTransform: activeTheme === "bar-hamburgueria" ? "uppercase" : "none"
																			},
																			children: item.nome
																		}),
																		!isStore && (() => {
																			const foodBadges = getFoodCardBadges(item);
																			if (!foodBadges.length) return null;
																			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																				className: "flex flex-wrap items-center gap-1.5 mt-1.5",
																				children: foodBadges.map((label) => {
																					const isPlus18 = label === "+18";
																					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																						className: "inline-flex items-center h-[24px] min-h-[24px] px-2 rounded-md text-[11px] font-semibold leading-none whitespace-nowrap",
																						style: {
																							backgroundColor: isPlus18 ? hexToRgba("#dc2626", isLightTheme ? .12 : .22) : hexToRgba(resolvedColors.accent, isLightTheme ? .1 : .16),
																							color: isPlus18 ? isLightTheme ? "#991b1b" : "#fca5a5" : safeAccentOnCard,
																							border: `1px solid ${isPlus18 ? hexToRgba("#dc2626", isLightTheme ? .35 : .45) : hexToRgba(resolvedColors.accent, .3)}`
																						},
																						children: label
																					}, label);
																				})
																			});
																		})(),
																		isJoias && item.material && item.material.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold",
																			style: {
																				backgroundColor: hexToRgba(resolvedColors.accent, .14),
																				color: safeAccentOnCard,
																				border: `1px solid ${hexToRgba(resolvedColors.accent, .3)}`
																			},
																			children: item.material.trim()
																		}),
																		isCosmeticos && item.volume && item.volume.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold",
																			style: {
																				backgroundColor: hexToRgba(resolvedColors.accent, .12),
																				color: safeAccentOnCard,
																				border: `1px solid ${hexToRgba(resolvedColors.accent, .28)}`
																			},
																			children: item.volume.trim()
																		}),
																		reviewsEnabled && ratingInfo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "inline-flex items-center gap-1 mt-1 text-xs tabular-nums",
																			style: { color: theme.muted },
																			children: ratingInfo.hasRatings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
																				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3 fill-[#fbbf24] text-[#fbbf24] shrink-0" }),
																				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																					className: "font-bold",
																					style: { color: theme.text },
																					children: ratingInfo.averageFormatted
																				}),
																				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																					"(",
																					ratingInfo.count,
																					")"
																				] })
																			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3 shrink-0 opacity-60" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sem avaliações" })] })
																		}),
																		descText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																			className: `text-xs sm:text-[13px] mt-1 leading-relaxed ${cat.scale.truncateDescription ? "line-clamp-2" : ""}`,
																			style: { color: theme.muted },
																			children: descText
																		})
																	] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
																		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
																			className: "font-bold leading-snug",
																			style: {
																				fontFamily: activeTheme === "bar-hamburgueria" ? "'Oswald', 'Bebas Neue', sans-serif" : theme.fontDisplay,
																				fontSize: `${cat.scale.titleFontPx}px`,
																				textTransform: activeTheme === "bar-hamburgueria" ? "uppercase" : "none"
																			},
																			children: item.nome
																		}),
																		!isStore && (() => {
																			const foodBadges = getFoodCardBadges(item);
																			if (!foodBadges.length) return null;
																			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																				className: "flex flex-wrap items-center gap-1.5 mt-1.5",
																				children: foodBadges.map((label) => {
																					const isPlus18 = label === "+18";
																					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																						className: "inline-flex items-center h-[24px] min-h-[24px] px-2 rounded-md text-[11px] font-semibold leading-none whitespace-nowrap",
																						style: {
																							backgroundColor: isPlus18 ? hexToRgba("#dc2626", isLightTheme ? .12 : .22) : hexToRgba(resolvedColors.accent, isLightTheme ? .1 : .16),
																							color: isPlus18 ? isLightTheme ? "#991b1b" : "#fca5a5" : safeAccentOnCard,
																							border: `1px solid ${isPlus18 ? hexToRgba("#dc2626", isLightTheme ? .35 : .45) : hexToRgba(resolvedColors.accent, .3)}`
																						},
																						children: label
																					}, label);
																				})
																			});
																		})(),
																		isJoias && item.material && item.material.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold",
																			style: {
																				backgroundColor: hexToRgba(resolvedColors.accent, .14),
																				color: safeAccentOnCard,
																				border: `1px solid ${hexToRgba(resolvedColors.accent, .3)}`
																			},
																			children: item.material.trim()
																		}),
																		isCosmeticos && item.volume && item.volume.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold",
																			style: {
																				backgroundColor: hexToRgba(resolvedColors.accent, .12),
																				color: safeAccentOnCard,
																				border: `1px solid ${hexToRgba(resolvedColors.accent, .28)}`
																			},
																			children: item.volume.trim()
																		}),
																		reviewsEnabled && ratingInfo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																			className: "inline-flex items-center gap-1 mt-1 text-xs tabular-nums",
																			style: { color: theme.muted },
																			children: ratingInfo.hasRatings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
																				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3 fill-[#fbbf24] text-[#fbbf24] shrink-0" }),
																				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																					className: "font-bold",
																					style: { color: theme.text },
																					children: ratingInfo.averageFormatted
																				}),
																				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
																					"(",
																					ratingInfo.count,
																					")"
																				] })
																			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3 shrink-0 opacity-60" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sem avaliações" })] })
																		})
																	] }), descText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																		className: `text-xs sm:text-[13px] my-auto leading-relaxed ${cat.scale.truncateDescription ? "line-clamp-2" : ""}`,
																		style: { color: theme.muted },
																		children: descText
																	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																		className: `${hasMediaBox || !descText ? "mt-auto" : "mt-0"} flex flex-wrap items-center justify-between gap-2 pt-2`,
																		style: { borderTop: `1px solid ${hexToRgba(resolvedColors.accent, .2)}` },
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-sm sm:text-[15.5px] font-bold tabular-nums whitespace-nowrap",
																			style: { color: cardPriceColor },
																			children: formatBRL(item.preco)
																		}), !staticExportMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																			className: "flex flex-row items-center gap-2 flex-nowrap flex-[1_1_240px] min-w-0",
																			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																				type: "button",
																				onClick: (e) => {
																					e.stopPropagation();
																					if (isRoupas && (item.tamanhos && item.tamanhos.length > 0 || item.cores && item.cores.length > 0)) {
																						openItemModal({
																							item,
																							itemId,
																							catIdx: origCatIdx,
																							itemIdx: origItemIdx,
																							catNome: cat.nome,
																							catIcon: catIconKey,
																							showPhoto,
																							cardAccent: cardPriceColor
																						});
																						return;
																					}
																					changeItemQty(itemId, item, 1);
																					if (publicMode && !exampleMode) onTrackAddToCart?.();
																				},
																				className: `mf-preview-btn flex-1 min-w-0 inline-flex items-center justify-center font-bold cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis ${itemQty > 0 ? "h-[36px] min-h-[36px] px-3 text-[14px]" : "h-[44px] min-h-[44px] px-4 text-xs"}`,
																				style: {
																					borderRadius: !activeStoreModel && activeTheme === "bar-hamburgueria" ? "8px" : "10px",
																					background: !hasCustomTheme && !activeStoreModel && activeTheme === "japones" ? "linear-gradient(135deg, rgba(212, 175, 55, 0.24), rgba(212, 175, 55, 0.08))" : resolvedColors.accent,
																					color: !hasCustomTheme && !activeStoreModel && activeTheme === "japones" ? "#f7e396" : accentText,
																					border: `1px solid ${resolvedColors.accent}`
																				},
																				children: storeConfig.texts.ctaLabel
																			}), itemQty > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																				className: "inline-flex flex-row items-center gap-[6px] flex-none",
																				onClick: (e) => e.stopPropagation(),
																				children: [
																					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																						type: "button",
																						"aria-label": `Diminuir quantidade de ${item.nome}`,
																						onClick: (e) => {
																							e.stopPropagation();
																							if (isRoupas && (item.tamanhos && item.tamanhos.length > 0 || item.cores && item.cores.length > 0) || !itemQuantities[itemId]) {
																								setComandaOpen(true);
																								return;
																							}
																							changeItemQty(itemId, item, -1);
																						},
																						className: "relative w-[36px] h-[36px] min-w-[36px] min-h-[36px] rounded-[10px] inline-flex items-center justify-center leading-none cursor-pointer transition-all flex-none before:content-[''] before:absolute before:-inset-1",
																						style: {
																							backgroundColor: hexToRgba(resolvedColors.accent, isLightTheme ? .09 : .12),
																							border: `1.5px solid ${isLightTheme ? cardPriceColor : resolvedColors.accent}`,
																							color: isLightTheme ? cardPriceColor : !hasCustomTheme && !activeStoreModel && activeTheme === "japones" ? "#f7e396" : safeAccentOnCard,
																							boxShadow: isLightTheme ? `0 4px 12px ${hexToRgba(resolvedColors.accent, .16)}` : `0 0 12px ${hexToRgba(resolvedColors.accent, .24)}`
																						},
																						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
																							className: "w-4 h-4",
																							strokeWidth: 2.5
																						})
																					}),
																					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																						className: "min-w-[24px] text-center text-[16px] font-bold leading-none tabular-nums",
																						style: { color: safeText },
																						children: itemQty
																					}),
																					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																						type: "button",
																						"aria-label": `Aumentar quantidade de ${item.nome}`,
																						onClick: (e) => {
																							e.stopPropagation();
																							if (isRoupas && (item.tamanhos && item.tamanhos.length > 0 || item.cores && item.cores.length > 0)) {
																								openItemModal({
																									item,
																									itemId,
																									catIdx: origCatIdx,
																									itemIdx: origItemIdx,
																									catNome: cat.nome,
																									catIcon: catIconKey,
																									showPhoto,
																									cardAccent: cardPriceColor
																								});
																								return;
																							}
																							changeItemQty(itemId, item, 1);
																						},
																						className: "mf-preview-btn relative w-[36px] h-[36px] min-w-[36px] min-h-[36px] rounded-[10px] inline-flex items-center justify-center leading-none cursor-pointer transition-all flex-none before:content-[''] before:absolute before:-inset-1",
																						style: {
																							background: resolvedColors.accent,
																							border: `1px solid ${resolvedColors.accent}`,
																							color: accentText,
																							boxShadow: isLightTheme ? `0 6px 18px ${hexToRgba(resolvedColors.accent, .18)}` : `0 0 16px ${hexToRgba(resolvedColors.accent, .4)}`
																						},
																						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
																							className: "w-4 h-4",
																							strokeWidth: 2.5
																						})
																					})
																				]
																			})]
																		})]
																	})]
																})
															]
														}, cardKey);
													})
												})
											]
										}, `${cat.nome}-${catIdx}`);
									}), filteredCategories.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-8 text-center rounded-xl text-sm",
										style: {
											border: `1px dashed ${borderColor}`,
											color: theme.muted
										},
										children: storeConfig.texts.emptyFilterText
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex justify-end mt-8",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => containerRef.current?.scrollIntoView({ behavior: "smooth" }),
										className: "mf-preview-btn w-11 h-11 rounded-full flex items-center justify-center cursor-pointer",
										style: {
											backgroundColor: theme.accent,
											color: accentText
										},
										"aria-label": "Voltar ao topo",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "w-5 h-5" })
									})
								}),
								publicMode && !staticExportMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-6 text-center text-[11px] opacity-65",
									style: { color: theme.muted },
									children: isStore ? "Contamos visitas de forma anônima para mostrar estatísticas ao dono do site. Ao finalizar uma compra, seu nome, WhatsApp e endereço do pedido são usados apenas pela loja para atender seu pedido." : "Contamos visitas de forma anônima para mostrar estatísticas ao dono do site."
								})
							]
						})
					]
				}),
				!staticExportMode && isStore && comandaTotalQty >= 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setComandaOpen(true),
					"aria-label": `Abrir carrinho com ${comandaTotalQty} unidades`,
					style: {
						position: "fixed",
						bottom: "16px",
						right: "16px",
						width: "56px",
						height: "56px",
						borderRadius: "9999px",
						zIndex: 60,
						backgroundColor: hexToRgba(resolvedColors.card, .88),
						backdropFilter: "blur(12px)",
						WebkitBackdropFilter: "blur(12px)",
						border: `1.5px solid ${resolvedColors.accent}`,
						color: safeAccentOnCard,
						boxShadow: isLightTheme ? `0 8px 24px ${hexToRgba(resolvedColors.accent, .22)}` : `0 8px 28px rgba(0,0,0,0.4), 0 0 22px ${hexToRgba(resolvedColors.accent, .4)}`,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						cursor: "pointer"
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-6 h-6" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "tabular-nums font-extrabold text-[11px] leading-none flex items-center justify-center",
						style: {
							position: "absolute",
							top: "-4px",
							right: "-4px",
							width: "20px",
							height: "20px",
							borderRadius: "9999px",
							backgroundColor: resolvedColors.accent,
							color: accentText,
							boxShadow: `0 2px 8px ${hexToRgba(resolvedColors.accent, .35)}`
						},
						children: comandaTotalQty
					})]
				}),
				!staticExportMode && comandaOpen && isStore && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-[65] bg-black/65 backdrop-blur-xs flex items-end justify-center",
					onClick: () => setComandaOpen(false),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						role: "dialog",
						"aria-modal": "true",
						"aria-label": "Seu Carrinho",
						className: "w-full max-w-2xl rounded-t-2xl p-5 flex flex-col justify-between shadow-2xl",
						style: {
							height: "80vh",
							maxHeight: "80vh",
							backgroundColor: hexToRgba(resolvedColors.card, .94),
							backdropFilter: "blur(18px)",
							WebkitBackdropFilter: "blur(18px)",
							color: safeText,
							borderTop: `1.5px solid ${resolvedColors.accent}`,
							borderLeft: `1px solid ${accentBorder}`,
							borderRight: `1px solid ${accentBorder}`,
							boxShadow: isLightTheme ? `0 -10px 30px ${hexToRgba(resolvedColors.accent, .16)}` : `0 -12px 40px rgba(0,0,0,0.45), 0 0 28px ${hexToRgba(resolvedColors.accent, .18)}`
						},
						onClick: (e) => e.stopPropagation(),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3 pb-3.5 shrink-0",
								style: { borderBottom: `1px solid ${borderColor}` },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, {
										className: "w-5 h-5",
										style: { color: safeAccentOnCard }
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-lg font-bold",
										style: { fontFamily: theme.fontDisplay },
										children: storeConfig.texts.cartTitle
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [comanda.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: clearCart,
										className: "text-xs font-medium underline opacity-75 hover:opacity-100 cursor-pointer px-2 py-1",
										style: { color: safeMuted },
										children: storeConfig.texts.clearCartLabel
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setComandaOpen(false),
										"aria-label": "Fechar carrinho",
										className: "p-2 rounded-lg cursor-pointer",
										style: { backgroundColor: isLightCard ? mixHex(resolvedColors.card, resolvedColors.bg, .5) : "rgba(255,255,255,0.06)" },
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex-1 overflow-y-auto py-4 space-y-3",
								children: comanda.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm",
									style: { color: safeMuted },
									children: storeConfig.texts.emptyCartText
								}) : comanda.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3 p-3 rounded-xl",
									style: {
										backgroundColor: resolvedColors.bg,
										border: `1px solid ${borderColor}`
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-[56px] h-[56px] rounded-lg overflow-hidden shrink-0 flex items-center justify-center",
											style: {
												backgroundColor: resolvedColors.card,
												border: `1px solid ${borderColor}`,
												color: safeAccentOnCard
											},
											children: (() => {
												const cartImgSrc = resolveCardImageSrc(entry.item);
												return cartImgSrc ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: cartImgSrc,
													alt: entry.item.nome,
													referrerPolicy: "no-referrer",
													className: "w-full h-full object-cover"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBag, { className: "w-5 h-5" });
											})()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-sm font-semibold truncate",
													children: entry.item.nome
												}),
												(entry.tamanho || entry.cor || entry.embalagemPresente) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] truncate mt-0.5",
													style: { color: safeMuted },
													children: [
														entry.tamanho ? `Tamanho: ${entry.tamanho}` : "",
														entry.cor ? `Cor: ${entry.cor}` : "",
														entry.embalagemPresente ? entry.embalagemPresentePreco && entry.embalagemPresentePreco > 0 ? `Embalagem p/ presente (+${formatBRL(entry.embalagemPresentePreco)})` : "Embalagem p/ presente" : ""
													].filter(Boolean).join(" · ")
												}),
												(() => {
													const unitPrice = entry.item.preco + (entry.embalagemPresente ? entry.embalagemPresentePreco || 0 : 0);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-xs font-mono tabular-nums",
														style: { color: safeMuted },
														children: [formatBRL(unitPrice), " un."]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-xs font-mono tabular-nums font-bold mt-0.5",
														style: { color: safeAccentOnBg },
														children: ["Subtotal: ", formatBRL(unitPrice * entry.qty)]
													})] });
												})()
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5 shrink-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": `Diminuir quantidade de ${entry.item.nome}`,
													onClick: () => updateQty(entry.key, -1),
													className: "relative w-[36px] h-[36px] rounded-lg flex items-center justify-center cursor-pointer before:content-[''] before:absolute before:-inset-1",
													style: { border: `1px solid ${accentBorder}` },
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-4 h-4" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-mono tabular-nums w-6 text-center font-bold",
													children: entry.qty
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": `Aumentar quantidade de ${entry.item.nome}`,
													onClick: () => updateQty(entry.key, 1),
													className: "relative w-[36px] h-[36px] rounded-lg flex items-center justify-center cursor-pointer before:content-[''] before:absolute before:-inset-1",
													style: { border: `1px solid ${accentBorder}` },
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"aria-label": `Remover ${entry.item.nome}`,
													onClick: () => removeItemFromCart(entry.key),
													className: "relative w-[36px] h-[36px] rounded-lg flex items-center justify-center cursor-pointer text-red-500 hover:text-red-400 before:content-[''] before:absolute before:-inset-1",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
												})
											]
										})
									]
								}, entry.key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-4 space-y-3 shrink-0",
								style: { borderTop: `1px solid ${borderColor}` },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between font-bold",
									style: { fontSize: "20px" },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono tabular-nums",
										style: { color: safeAccentOnCard },
										children: formatBRL(comandaTotalPrice)
									})]
								}), (() => {
									const storePaymentMethods = getActiveStorePaymentMethods(menu.paymentConfig);
									const missingPaymentSetup = isStore && !exampleMode && !storePaymentMethods.hasAny;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [missingPaymentSetup && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-amber-500 text-center",
										children: "Esta loja ainda não configurou como receber pedidos"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: comanda.length === 0 || missingPaymentSetup,
										onClick: () => {
											setComandaOpen(false);
											setCheckoutOpen(true);
										},
										className: "w-full h-[52px] rounded-xl text-sm font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed",
										style: {
											backgroundColor: resolvedColors.accent,
											color: accentText,
											boxShadow: isLightTheme ? `0 8px 24px ${hexToRgba(resolvedColors.accent, .18)}` : `0 6px 20px ${hexToRgba(resolvedColors.accent, .3)}`
										},
										children: storeConfig.texts.checkoutButtonLabel
									})] });
								})()]
							})
						]
					})
				}),
				!staticExportMode && comandaOpen && !isStore && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end",
					onClick: () => setComandaOpen(false),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "w-full max-w-md h-full p-5 flex flex-col justify-between",
						style: {
							backgroundColor: resolvedColors.card,
							color: safeText,
							borderLeft: `1px solid ${accentBorder}`
						},
						onClick: (e) => e.stopPropagation(),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between pb-4",
								style: { borderBottom: `1px solid ${borderColor}` },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-lg font-bold",
									style: { fontFamily: theme.fontDisplay },
									children: "Sua Comanda"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setComandaOpen(false),
									className: "p-2 rounded-lg cursor-pointer",
									style: { backgroundColor: isLightCard ? mixHex(resolvedColors.card, resolvedColors.bg, .5) : "rgba(255,255,255,0.06)" },
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex-1 overflow-y-auto py-4 space-y-2.5",
								children: comanda.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm",
									style: { color: safeMuted },
									children: "Sua comanda está vazia. Clique em \"Pedir / Adicionar\" nos pratos para simular o pedido."
								}) : comanda.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-3 p-3 rounded-xl",
									style: {
										backgroundColor: resolvedColors.bg,
										border: `1px solid ${borderColor}`
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-sm font-semibold truncate",
											children: entry.item.nome
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-mono tabular-nums",
											style: { color: safeAccentOnBg },
											children: formatBRL(entry.item.preco * entry.qty)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 shrink-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => updateQty(entry.key, -1),
												className: "w-7 h-7 rounded-md flex items-center justify-center cursor-pointer",
												style: { border: `1px solid ${accentBorder}` },
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3.5 h-3.5" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-mono tabular-nums w-5 text-center",
												children: entry.qty
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => updateQty(entry.key, 1),
												className: "w-7 h-7 rounded-md flex items-center justify-center cursor-pointer",
												style: { border: `1px solid ${accentBorder}` },
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
											})
										]
									})]
								}, entry.key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-4 space-y-3",
								style: { borderTop: `1px solid ${borderColor}` },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between font-bold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total estimado" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono tabular-nums",
										style: { color: theme.accent },
										children: formatBRL(comandaTotalPrice)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: clearCart,
									className: "w-full py-2.5 rounded-lg text-sm font-bold cursor-pointer",
									style: {
										backgroundColor: theme.accent,
										color: accentText
									},
									children: "Limpar Comanda"
								})]
							})
						]
					})
				}),
				!staticExportMode && isStore && checkoutOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckoutPlaceholder, {
					cart: comanda,
					total: comandaTotalPrice,
					onConfirm: handleCheckout,
					onOrderSuccess: clearCart,
					onClose: () => setCheckoutOpen(false),
					storeSlug: menu.slug,
					storeName: menu.nome_restaurante,
					paymentConfig: menu.paymentConfig,
					isExampleMode: exampleMode,
					accentColor: resolvedColors.accent,
					accentText,
					surfaceBg: resolvedColors.card,
					subSurfaceBg: resolvedColors.bg,
					textColor: safeText,
					mutedColor: safeMuted,
					borderColor: accentBorder,
					fontDisplay: theme.fontDisplay,
					fontBody: theme.fontBody
				}),
				selectedModalItem && (() => {
					const modalRating = getItemRatingInfo(selectedModalItem.itemId);
					const alreadyReviewed = Boolean(modalRating.saved);
					const modalSurface = resolvedColors.card;
					const modalSubSurface = isLightCard ? mixHex(resolvedColors.card, resolvedColors.bg, .45) : "rgba(255,255,255,0.04)";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4",
						onClick: () => setSelectedModalItem(null),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "dialog",
							"aria-modal": "true",
							"aria-labelledby": "preview-modal-title",
							className: "relative z-[1] w-full max-w-[580px] max-h-[90vh] overflow-y-auto rounded-[20px] shadow-2xl",
							style: {
								backgroundColor: modalSurface,
								color: safeText,
								border: `1px solid ${accentBorder}`,
								fontFamily: theme.fontBody
							},
							onClick: (e) => e.stopPropagation(),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Fechar detalhes",
									onClick: () => setSelectedModalItem(null),
									className: "absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer",
									style: {
										backgroundColor: hexToRgba(resolvedColors.card, .92),
										color: safeText,
										border: `1px solid ${accentBorder}`
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative w-full h-[240px] flex items-center justify-center overflow-hidden",
									style: {
										background: isLightCard ? `radial-gradient(circle at 30% 30%, ${mixHex(resolvedColors.card, resolvedColors.bg, .55)}, ${resolvedColors.bg} 85%)` : `radial-gradient(circle at 30% 30%, ${mixHex(resolvedColors.card, "#ffffff", .08)}, ${resolvedColors.bg} 85%)`,
										color: safeAccentOnCard
									},
									children: [selectedModalItem.showPhoto && selectedModalItem.item.imagem_url ? isFsPhotoRef(selectedModalItem.item.imagem_url) ? (() => {
										const thumbFallback = resolveCardImageSrc(selectedModalItem.item);
										const showBlurredThumb = !modalLargePhoto && Boolean(thumbFallback);
										const finalSrc = modalLargePhoto || thumbFallback;
										return finalSrc ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: finalSrc,
											alt: selectedModalItem.item.nome,
											referrerPolicy: "no-referrer",
											className: "w-full h-full object-cover block transition-all duration-300",
											style: showBlurredThumb ? {
												filter: "blur(6px)",
												transform: "scale(1.04)"
											} : void 0
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "opacity-65 scale-150",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryIcon, { iconKey: selectedModalItem.catIcon })
										});
									})() : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: staticExportMode ? selectedModalItem.item.imagem_url : formatStockPhotoUrl(selectedModalItem.item.imagem_url, 720),
										alt: selectedModalItem.item.nome,
										referrerPolicy: "no-referrer",
										className: "w-full h-full object-cover block"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "opacity-65 scale-150",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryIcon, { iconKey: selectedModalItem.catIcon })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "pointer-events-none absolute inset-0",
										style: { background: `linear-gradient(to top, ${modalSurface} 0%, transparent 48%)` }
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-6 space-y-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-semibold mb-1",
												style: { color: safeAccentOnCard },
												children: selectedModalItem.catNome
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												id: "preview-modal-title",
												className: "text-2xl sm:text-[28px] font-bold leading-tight",
												style: { fontFamily: theme.fontDisplay },
												children: selectedModalItem.item.nome
											}),
											(!isStore && getFoodCardBadges(selectedModalItem.item).length > 0 || isJoias && selectedModalItem.item.material?.trim() || isCosmeticos && (selectedModalItem.item.volume?.trim() || selectedModalItem.item.tipo_pele?.trim() || selectedModalItem.item.tom?.trim())) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-1.5 mt-2",
												children: [
													!isStore && getFoodCardBadges(selectedModalItem.item).map((label) => {
														const isPlus18 = label === "+18";
														return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "inline-flex items-center h-[24px] min-h-[24px] px-2.5 rounded-md text-[11px] font-semibold leading-none whitespace-nowrap",
															style: {
																backgroundColor: isPlus18 ? hexToRgba("#dc2626", isLightTheme ? .12 : .22) : hexToRgba(resolvedColors.accent, isLightTheme ? .1 : .16),
																color: isPlus18 ? isLightTheme ? "#991b1b" : "#fca5a5" : safeAccentOnCard,
																border: `1px solid ${isPlus18 ? hexToRgba("#dc2626", isLightTheme ? .35 : .45) : hexToRgba(resolvedColors.accent, .3)}`
															},
															children: label
														}, label);
													}),
													isJoias && selectedModalItem.item.material?.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold",
														style: {
															backgroundColor: hexToRgba(resolvedColors.accent, .14),
															color: safeAccentOnCard,
															border: `1px solid ${hexToRgba(resolvedColors.accent, .32)}`
														},
														children: selectedModalItem.item.material.trim()
													}),
													isCosmeticos && selectedModalItem.item.volume?.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold",
														style: {
															backgroundColor: hexToRgba(resolvedColors.accent, .12),
															color: safeAccentOnCard,
															border: `1px solid ${hexToRgba(resolvedColors.accent, .28)}`
														},
														children: selectedModalItem.item.volume.trim()
													}),
													isCosmeticos && selectedModalItem.item.tipo_pele?.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium",
														style: {
															backgroundColor: modalSubSurface,
															color: safeMuted,
															border: `1px solid ${borderColor}`
														},
														children: SKIN_TYPE_LABELS[selectedModalItem.item.tipo_pele.trim().toLowerCase()] || selectedModalItem.item.tipo_pele.trim()
													}),
													isCosmeticos && selectedModalItem.item.tom?.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium",
														style: {
															backgroundColor: modalSubSurface,
															color: safeMuted,
															border: `1px solid ${borderColor}`
														},
														children: ["Tom: ", selectedModalItem.item.tom.trim()]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-2 text-sm leading-relaxed",
												style: { color: safeMuted },
												children: selectedModalItem.item.descricao || storeConfig.texts.fallbackDesc
											})
										] }),
										(() => {
											const itemSizes = isRoupas ? selectedModalItem.item.tamanhos || [] : [];
											const itemColors = isRoupas ? selectedModalItem.item.cores || [] : [];
											const needsSize = itemSizes.length > 0 && !selectedSize;
											const needsColor = itemColors.length > 0 && !selectedColor;
											const wrapPrice = isJoias ? selectedModalItem.item.embalagem_presente_preco !== void 0 ? selectedModalItem.item.embalagem_presente_preco : menu.giftWrapPrice : void 0;
											const hasGiftWrap = isJoias && typeof wrapPrice === "number" && Number.isFinite(wrapPrice);
											const displayPrice = selectedModalItem.item.preco + (hasGiftWrap && giftWrapSelected ? wrapPrice : 0);
											const addBlocked = needsSize || needsColor;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												itemSizes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-xs font-bold uppercase tracking-wide",
														style: { color: safeMuted },
														children: ["Tamanho ", selectedSize ? `· ${selectedSize}` : staticExportMode ? "" : "(obrigatório)"]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex flex-wrap gap-2",
														children: itemSizes.map((sz) => {
															const active = selectedSize === sz;
															return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																"aria-pressed": active,
																onClick: () => setSelectedSize(sz),
																className: "h-[44px] min-h-[44px] min-w-[48px] px-4 rounded-xl text-sm font-bold cursor-pointer transition-colors",
																style: {
																	backgroundColor: active ? resolvedColors.accent : modalSubSurface,
																	color: active ? accentText : safeText,
																	border: `1.5px solid ${active ? resolvedColors.accent : borderColor}`
																},
																children: sz
															}, sz);
														})
													})]
												}),
												itemColors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-xs font-bold uppercase tracking-wide",
														style: { color: safeMuted },
														children: ["Cor ", selectedColor ? `· ${selectedColor}` : staticExportMode ? "" : "(obrigatório)"]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "flex flex-wrap gap-1.5",
														children: itemColors.map((cor) => {
															const active = selectedColor === cor;
															const swatchHex = resolveColorSwatchHex(cor);
															return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																"aria-label": `Cor ${cor}`,
																"aria-pressed": active,
																title: cor,
																onClick: () => setSelectedColor(cor),
																className: "w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer transition-transform",
																style: {
																	border: active ? `2px solid ${resolvedColors.accent}` : "2px solid transparent",
																	backgroundColor: active ? hexToRgba(resolvedColors.accent, .14) : "transparent"
																},
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "w-[28px] h-[28px] rounded-full block",
																	style: {
																		backgroundColor: swatchHex,
																		border: `1px solid ${hexToRgba("#000000", .2)}`
																	}
																})
															}, cor);
														})
													})]
												}),
												hasGiftWrap && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													className: "flex items-center justify-between gap-3 p-3 rounded-xl cursor-pointer min-h-[44px]",
													style: {
														backgroundColor: giftWrapSelected ? hexToRgba(resolvedColors.accent, .12) : modalSubSurface,
														border: `1px solid ${giftWrapSelected ? resolvedColors.accent : borderColor}`
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-2.5 text-sm font-semibold",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "checkbox",
															checked: giftWrapSelected,
															onChange: (e) => setGiftWrapSelected(e.target.checked),
															className: "w-4 h-4 accent-current"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Embalagem para presente" })]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs font-bold tabular-nums shrink-0",
														style: { color: safeAccentOnCard },
														children: wrapPrice > 0 ? `+ ${formatBRL(wrapPrice)}` : "Inclusa"
													})]
												}),
												!staticExportMode && addBlocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-medium",
													style: { color: safeAccentOnCard },
													children: needsSize && needsColor ? "Selecione tamanho e cor antes de adicionar ao carrinho." : needsSize ? "Selecione um tamanho antes de adicionar ao carrinho." : "Selecione uma cor antes de adicionar ao carrinho."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between gap-3 pt-3.5",
													style: {
														paddingBottom: reviewsEnabled ? "14px" : "0",
														borderTop: `1px solid ${borderColor}`,
														borderBottom: reviewsEnabled ? `1px solid ${borderColor}` : "none"
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-2xl font-bold tabular-nums",
														style: { color: safeAccentOnCard },
														children: formatBRL(displayPrice)
													}), !staticExportMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: addBlocked,
														onClick: () => {
															if (addBlocked) return;
															changeItemQty(selectedModalItem.itemId, selectedModalItem.item, 1, {
																...selectedSize ? { tamanho: selectedSize } : {},
																...selectedColor ? { cor: selectedColor } : {},
																...hasGiftWrap && giftWrapSelected ? {
																	embalagemPresente: true,
																	embalagemPresentePreco: wrapPrice
																} : {}
															});
															if (publicMode && !exampleMode) onTrackAddToCart?.();
															if (itemSizes.length > 0 || itemColors.length > 0 || hasGiftWrap) {
																setSelectedModalItem(null);
																setComandaOpen(true);
															}
														},
														className: "mf-preview-btn px-4 h-[44px] min-h-[44px] rounded-xl text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed",
														style: {
															backgroundColor: resolvedColors.accent,
															color: accentText
														},
														children: storeConfig.texts.modalCtaLabel
													})]
												})
											] });
										})(),
										reviewsEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
											className: "space-y-3",
											"aria-label": "Avaliações",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
														className: "text-lg font-bold",
														style: { fontFamily: theme.fontDisplay },
														children: "Avaliações"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums",
														style: { color: theme.muted },
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-3.5 h-3.5 ${modalRating.hasRatings ? "fill-[#fbbf24] text-[#fbbf24]" : "opacity-60"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: modalRating.hasRatings ? `${modalRating.averageFormatted} (${modalRating.count} ${modalRating.count === 1 ? "avaliação" : "avaliações"})` : "Sem avaliações" })]
													})]
												}),
												alreadyReviewed && modalRating.saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "px-3.5 py-2.5 rounded-xl text-sm font-bold",
													style: {
														backgroundColor: modalSubSurface,
														border: `1px solid ${borderColor}`,
														color: isLightCard ? "#047857" : "#4ade80"
													},
													children: formatDeviceRatedLabel(Number(modalRating.saved.stars || 5))
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-3",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "flex items-center gap-1.5",
															role: "radiogroup",
															"aria-label": "Nota de 1 a 5 estrelas",
															children: [
																1,
																2,
																3,
																4,
																5
															].map((starValue) => {
																const lit = starValue <= selectedStars;
																return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	disabled: submittingReview,
																	"aria-label": `${starValue} ${starValue > 1 ? "estrelas" : "estrela"}`,
																	onClick: () => {
																		setSelectedStars(starValue);
																		setReviewError("");
																	},
																	className: "p-1 transition-transform cursor-pointer hover:scale-110 disabled:opacity-50",
																	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-6 h-6 ${lit ? "fill-[#fbbf24] text-[#fbbf24]" : isLightTheme ? "text-slate-300" : "text-white/25"}` })
																}, starValue);
															})
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
															value: reviewComment,
															disabled: submittingReview,
															maxLength: 500,
															onChange: (e) => setReviewComment(e.target.value.slice(0, 500)),
															placeholder: storeConfig.texts.reviewPlaceholder,
															className: "w-full min-h-[82px] px-3 py-2.5 rounded-xl text-sm outline-none resize-y disabled:opacity-70",
															style: {
																backgroundColor: modalSubSurface,
																color: theme.text,
																border: `1px solid ${borderColor}`
															}
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex flex-wrap items-center justify-between gap-3",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																type: "button",
																disabled: submittingReview,
																onClick: () => void handleSubmitReview(),
																className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed",
																style: {
																	backgroundColor: theme.accent,
																	color: accentText
																},
																children: [submittingReview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: submittingReview ? "Enviando..." : "Enviar avaliação" })]
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[11px]",
																style: { color: theme.muted },
																children: "Uma avaliação por aparelho."
															})]
														}),
														reviewError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-xs font-semibold text-red-500",
															children: reviewError
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "space-y-2.5 pt-1",
													children: isLocalReviewsActive ? modalCommentsLoading && modalComments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "py-3 flex items-center gap-2 text-xs",
														style: { color: theme.muted },
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Carregando avaliações..." })]
													}) : modalComments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs",
														style: { color: theme.muted },
														children: "Nenhuma avaliação ainda. Seja o primeiro a avaliar!"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [modalComments.map((rev) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "p-3 rounded-xl",
														style: {
															backgroundColor: modalSubSurface,
															border: `1px solid ${borderColor}`
														},
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center justify-between gap-2 text-xs",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [rev.authorLabel ? `${rev.authorLabel} · ` : "", rev.dateLabel] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "inline-flex items-center gap-0.5 text-[#fbbf24]",
																children: [
																	1,
																	2,
																	3,
																	4,
																	5
																].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-3 h-3 ${s <= rev.nota ? "fill-[#fbbf24] text-[#fbbf24]" : "text-slate-400/40"}` }, s))
															})]
														}), rev.comentario && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-xs leading-relaxed mt-1.5",
															style: { color: theme.muted },
															children: rev.comentario
														})]
													}, `${rev.source}:${rev.id}`)), modalCommentsHasMore && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: modalCommentsLoading,
														onClick: () => void loadModalComments(selectedModalItem.itemId, modalCommentsCursor, true),
														className: "w-full py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50",
														style: {
															backgroundColor: modalSubSurface,
															color: safeText,
															border: `1px solid ${borderColor}`
														},
														children: modalCommentsLoading ? "Carregando..." : "Ver mais"
													})] }) : modalRating.reviews.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs",
														style: { color: theme.muted },
														children: "Nenhuma avaliação ainda. Seja o primeiro a avaliar!"
													}) : modalRating.reviews.map((rev, rIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "p-3 rounded-xl",
														style: {
															backgroundColor: modalSubSurface,
															border: `1px solid ${borderColor}`
														},
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center justify-between gap-2 text-xs",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
																rev.author,
																" · ",
																rev.dateLabel
															] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "inline-flex items-center gap-0.5 text-[#fbbf24]",
																children: [
																	1,
																	2,
																	3,
																	4,
																	5
																].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-3 h-3 ${s <= rev.stars ? "fill-[#fbbf24] text-[#fbbf24]" : "text-slate-400/40"}` }, s))
															})]
														}), rev.comment && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
															className: "text-xs leading-relaxed mt-1.5",
															style: { color: theme.muted },
															children: rev.comment
														})]
													}, `${rev.author}-${rIdx}`))
												})
											]
										})
									]
								})
							]
						})
					});
				})(),
				!publicMode && !staticExportMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublishModal, {
					menu,
					isOpen: publishModalOpen,
					isPublishing: publishing,
					isUnpublishing: unpublishing,
					error: publishError,
					onClose: () => setPublishModalOpen(false),
					onRepublish: () => void handleOneClickPublish(),
					onUnpublish: () => void handleUnpublishFromPreview()
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeCustomizerDrawer, {
					isOpen: themeDrawerOpen,
					storeType,
					themeModel: activeTheme,
					siteName: menu.nome_restaurante,
					defaultColors: baseThemeDefaults,
					initialOverrides: menu.theme,
					saving: savingTheme,
					onDraftChange: (next) => setLiveThemeOverride(next),
					onSave: handleSaveCustomTheme,
					onClose: () => setThemeDrawerOpen(false)
				})] })
			]
		});
	}
	// client/export-entry/staticMain.tsx
	function mountStaticSite() {
		const rootEl = document.getElementById("root");
		const payload = window.__SITE_DATA__;
		if (!rootEl || !payload || !payload.menu) return;
		if (payload.menu.nome_restaurante) document.title = payload.menu.nome_restaurante;
		(0, import_client.createRoot)(rootEl).render(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.StrictMode, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuPreviewRenderer, {
			menu: payload.menu,
			publicMode: true,
			staticExportMode: true,
			thumbMap: payload.thumbMap || {},
			largeMap: payload.largeMap || {},
			heroTextureOverride: payload.heroTexture || void 0
		}) }));
	}
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountStaticSite);
	else mountStaticSite();
})();
