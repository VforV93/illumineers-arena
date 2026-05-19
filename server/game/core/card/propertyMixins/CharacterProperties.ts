import type { CardType, MoveZoneDestination, Play } from '../../Constants';
import { AbilityRestriction, AbilityType, EffectName, EventName, KeywordName, StandardTriggeredAbilityType, StatType, WildcardRelativePlayer, ZoneName } from '../../Constants';
import type { GameEvent } from '../../event/GameEvent';
import type Game from '../../Game';
import type { GameObjectId } from '../../GameObjectBase';
import type { Player } from '../../Player';
import { InPlayCard, type IInPlayCard, type IInPlayCardState, type InPlayCardConstructor } from '../baseClasses/InPlayCard';
import {
    clearPendingDamageDefeatAfterHealIfDamageRemoved,
    clearPendingDamageDefeatIfHealedOutOfDangerZone as clearPendingDamageDefeatIfHealedOutOfDangerZoneShared,
} from '../pendingDamageDefeatClear';
import type { Card, CardConstructor } from '../Card';
import { InitializeCardStateOption } from '../Card';
import { WithDamage, type ICardWithDamageProperty } from './Damage';
import { WithPrintedStrength, type ICardWithPrintedStrengthProperty } from './PrintedStrength';
import * as Contract from '../../utils/Contract';
import type { IAbilityPropsWithType, IConstantAbilityProps, ITriggeredAbilityBaseProps, ITriggeredAbilityProps, IWhenQuestTriggeredAbilityProps, WhenTypeOrStandard } from '../../../Interfaces';
import type { SimpleZone } from '../../zone/SimpleZone';
import type { ActionAbility } from '../../ability/ActionAbility';
import type { ConstantAbility } from '../../ongoingEffect/ConstantAbility';
import type { TriggeredAbilityBase } from '../../ability/TriggeredAbility';
import TriggeredAbility from '../../ability/TriggeredAbility';
import type { PlayerOrCardAbility } from '../../ability/PlayerOrCardAbility';
import { DefeatSourceType, type IDamageSource } from '../../../IDamageOrDefeatSource';
import StatsModifierWrapper from '../../ongoingEffect/effectImpl/StatsModifierWrapper';
import type { AbilityContext } from '../../ability/AbilityContext';
import * as EnumHelpers from '../../utils/EnumHelpers';
import type { ICardWithPrintedQuestValueProperty } from './PrintedQuestValue';
import { WithPrintedQuestValue } from './PrintedQuestValue';
import { FrameworkDefeatCardSystem } from '../../../gameSystems/FrameworkDefeatCardSystem';
import type { ICardWithFreshInkProperty } from './FreshInk';
import { WithFreshInk } from './FreshInk';
import type { CharacterCard } from '../CharacterCard';
import { ShiftZone } from '../../zone/Shift';
import type { ILocationCard } from './LocationProperties';
import { MoveToLocationAction } from '../../../actions/MoveToLocationAction';
import { InitiateAttackAction } from '../../../actions/InitiateAttackAction';
import { QuestAction } from '../../../actions/QuestAction';
import type { OngoingCardEffect } from '../../ongoingEffect/OngoingCardEffect';
import { WithPrintedSingerValue, type ICardWithPrintedSingerProperty } from './PrintedSingerValue';
import { VanishAbility } from '../../../abilities/keyword/VanishAbility';
import type { KeywordWithNumericValue, VanishKeywordInstance } from '../../ability/KeywordInstance';
import { BoostAbility } from '../../../abilities/keyword/BoostAbility';
import type { EffectAbility } from '../../ability/EffectAbility';
import type { ICardWithUnderZoneProperty } from './UnderZone';
import { WithUnderZone } from './UnderZone';
import type { IInPlayCardAbilityRegistrar } from '../AbilityRegistrationInterfaces';
import { statePrimitive, stateRef, stateRefArray } from '../../state/state-decorators';
import { registerStateBase } from '../../state/class-decorators';

export const CharacterPropertiesCard = WithCharacterProperties(InPlayCard);

export interface ICharacterAbilityRegistar<T extends ICharacterCard> extends IInPlayCardAbilityRegistrar<T> {
    addOnAttackAbility(properties: Omit<ITriggeredAbilityProps<T>, 'when' | 'aggregateWhen'>): void;
    addVanishAbility(): TriggeredAbility;
    addBoostAbility(): EffectAbility;
    addWhenQuestTriggeredAbility(properties: IWhenQuestTriggeredAbilityProps<T>): TriggeredAbility;
}

export interface ICharacterPropertiesCardState extends IInPlayCardState {
    lastPlayerToModifyHpRef: GameObjectId<Player> | null;
    shiftZoneRef: GameObjectId<ShiftZone> | null;
    parentLocationRef: GameObjectId<ILocationCard> | null;
}

export interface ICharacterCard extends IInPlayCard, ICardWithPrintedSingerProperty, ICardWithDamageProperty, ICardWithPrintedStrengthProperty, ICardWithPrintedQuestValueProperty, ICardWithFreshInkProperty, ICardWithUnderZoneProperty {
    get defaultZone(): Play;
    get capturedUnits(): ICharacterCard[];
    get lastPlayerToModifyHp(): Player;
    get isClone(): boolean;
    get shiftZone(): ShiftZone;
    get shiftedCharacterCards(): ICharacterCard[];
    get parentLocation(): ILocationCard | null;

    getCaptor(): ICharacterCard | null;
    isAttacking(): boolean;
    isCaptured(): boolean;
    isUpgraded(): boolean;  // TODO: make this isShifted?
    isShifted(): boolean;
    hasShifted(): boolean;
    hasExperience(): boolean;
    hasShield(): boolean;
    effectsPreventAttack(target: Card);
    effectsPreventSing();
    moveToCaptureZone(targetZone: ZoneName);  //  : CaptureZone  TODO remove this
    checkRegisterWhenPlayedKeywordAbilities(event: GameEvent);
    checkRegisterOnAttackKeywordAbilities(event: GameEvent);
    checkRegisterWhenDefeatedKeywordAbilities(event: GameEvent);
    checkRegisterWhenCapturedKeywordAbilities(event: GameEvent);
    unregisterWhenPlayedKeywords();
    unregisterAttackKeywords();
    unregisterWhenDefeatedKeywords();
    unregisterWhenCapturedKeywords();
    checkDefeatedByOngoingEffect(): void;
    clearPendingDamageDefeatIfHealedOutOfDangerZone(): void;
    refreshWhileInPlayKeywordAbilityEffects();
    unattachUpgrade(upgrade, event);
    canSing(): boolean;
    canAttachPilot(pilot: ICharacterCard): boolean;
    unshiftCharacter(character, event);
    shiftCharacter(character);
    getNumericKeywordTotal(keywordName: KeywordName.Challenger | KeywordName.Resist | KeywordName.Singer): number | null;
    getMaxCharacterAttackLimit(): number;

    shiftTo(newParentCard: ICharacterCard, entersExerted?: boolean);
    canShift(targetCard: Card, context: AbilityContext, controller?: Player): boolean;
    isInLocation(location: ILocationCard): boolean;
    isInAnyLocation(): boolean;
    moveToLocation(location: ILocationCard);
    removeFromLocation();
    addVanishAbility(): TriggeredAbility;
    addBoostAbility(): EffectAbility;
}


/**
 * Mixin function that adds the standard properties for a character to a base class.
 * Specifically it gains:
 * - Willpower, damage, and strength (from the corresponding mixins {@link WithPrintedWillpower}, {@link WithDamage}, and {@link WithPrintedStrength})
 * - the ability for willpower and strength to be modified by effects
 * - the {@link InitiateAttackAction} ability so that the card can attack
 * - the ability to have attached upgrades
 */
export function WithCharacterProperties<TBaseClass extends InPlayCardConstructor<TState>, TState extends IInPlayCardState>(BaseClass: TBaseClass) {
    // create a "base" class that has the damage, hp, and power properties from other mixins
    const StatsAndDamageClass = WithPrintedSingerValue(WithUnderZone(WithFreshInk(WithDamage(WithPrintedStrength(WithPrintedQuestValue(BaseClass as TBaseClass & CardConstructor<TState>))))));

    @registerStateBase()
    class AsCharacter extends StatsAndDamageClass implements ICharacterCard {
        public static registerRulesListeners(game: Game) {
            // register listeners for when-played keyword abilities (see comment in EventWindow.ts for explanation of 'postResolve')
            game.on(EventName.OnUnitEntersPlay + ':postResolve', (event) => {
                const card = event.card as Card;
                if (card.isCharacter()) {
                    card.checkRegisterWhenPlayedKeywordAbilities(event);
                }
            });

            // register listeners for on-attack keyword abilities
            game.on(EventName.OnAttackDeclared, (event) => {
                const card = event.attack.attacker as Card;
                if (card.isCharacter()) {
                    card.checkRegisterOnAttackKeywordAbilities(event);
                }
            });

            // register listeners for on-defeat keyword abilities
            game.on(EventName.OnCardBanished + ':preResolve', (event) => {
                const card = event.card as Card;
                if (card.zoneName !== ZoneName.Inkwell && card.isCharacter()) {
                    card.checkRegisterWhenDefeatedKeywordAbilities(event);
                }
            });

            // TODO: add listeners for when-shift(have a card under) keyword abilities

            // // register listeners for on-capture keyword abilities  NO CAPTURE IN Lorcana
            // game.on(EventName.OnCardCaptured, (event) => {
            //     const card = event.card as Card;
            //     Contract.assertTrue(card.isNonLeaderUnit());
            //     card.checkRegisterWhenCapturedKeywordAbilities(event);
            // });
        }

        // ************************************* FIELDS AND PROPERTIES *************************************
        private readonly defaultAttackAction: InitiateAttackAction;

        @stateRef()
        private accessor lastPlayerToModifyHpRef: Player | null = null;

        public get lastPlayerToModifyHp(): Player {
            Contract.assertTrue(this.isInPlay());
            return this.lastPlayerToModifyHpRef;
        }

        @stateRefArray()
        private accessor _attackKeywordAbilities: (TriggeredAbilityBase | ConstantAbility)[] | null = null;

        @stateRefArray()
        private accessor _whenCapturedKeywordAbilities: TriggeredAbilityBase[] | null = null;

        @stateRefArray()
        private accessor _whenDefeatedKeywordAbilities: TriggeredAbilityBase[] | null = null;

        @stateRefArray()
        private accessor _whenPlayedKeywordAbilities: TriggeredAbilityBase[] | null = null;

        @stateRefArray()
        private accessor _whileInPlayKeywordAbilities: ConstantAbility[] | null = null;

        @stateRefArray()
        protected accessor pilotingActionAbilities: ActionAbility[] = [];

        @stateRefArray()
        protected accessor pilotingTriggeredAbilities: TriggeredAbilityBase[] = [];

        @stateRefArray()
        private accessor _pilotingConstantAbilities: ConstantAbility[] = []

        @stateRef()
        protected accessor boostActionAbility: EffectAbility;

        @stateRef<ShiftZone>() protected accessor shiftZoneRef: ShiftZone | null = null;
        @stateRef<ILocationCard>() protected accessor parentLocationRef: ILocationCard | null = null;

        @statePrimitive()
        private accessor _expiredLastingEffectChangedRemainingHp: boolean = false;

        // private _cardsPlayedThisWatcher: CardsPlayedThisPhaseWatcher;  TODO: implement this???
        // private _leadersDeployedThisPhaseWatcher: LeadersDeployedThisPhaseWatcher;

        public get capturedUnits() {
            throw new Error('Method not implemented.');
            // // this.assertPropertyEnabledForZone(this.state.captureZone, 'capturedUnits');
            // return this.captureZone.cards;
            return null;
        }

        public get shiftZone(): ShiftZone {
            const ref = this.shiftZoneRef;
            this.assertPropertyEnabledForZone(ref, 'shiftZone');
            if (ref == null) {
                throw new Error('shiftZoneRef unexpectedly null');
            }
            return ref;
        }

        public get shiftedCharacterCards(): ICharacterCard[] {
            return this.shiftZone.cards;
        }

        public get defaultZone(): Play {
            return ZoneName.Character; // TODO: remove this later!!!
        }

        public get isClone(): boolean {
            // return this.hasOngoingEffect(EffectName.IsClonedUnit);
            throw new Error('CharacterProperties.isClone: not implemented');
        }

        public get parentLocation(): ILocationCard | null {
            Contract.assertTrue(this.isInPlay());
            return this.parentLocationRef;
        }

        private set parentLocation(value: ILocationCard | null) {
            this.parentLocationRef = value;
        }

        public getCaptor(): ICharacterCard | null {
            throw new Error('CharacterProperties.getCaptor: not implemented');
            // if (this.zone.name !== ZoneName.Capture) {
            //     return null;
            // }

            // return this.zone.captor;
        }

        public isAttacking(): boolean {
            return this === this.activeAttack?.attacker;
        }

        public isCaptured(): boolean {  // TODO: maybe is shifted?
            // return this.zoneName === ZoneName.Capture;
            throw new Error('CharacterProperties.isCaptured: not implemented');
        }

        public isUpgraded(): boolean {
            // return this.state.upgrades.length > 0;
            throw new Error('CharacterProperties.isUpgraded: not implemented');
        }

        public isShifted(): boolean {
            // return this.state.shiftedCharacterCard != null;
            return this.zoneName === ZoneName.Shift;
        }

        public hasExperience(): boolean {
            throw new Error('CharacterProperties.hasExperience: not implemented');
            // return this.upgrades.some((card) => card.isExperience());
        }

        public hasShield(): boolean {
            throw new Error('CharacterProperties.hasShield: not implemented');
            // return this.upgrades.some((card) => card.isShield());
        }

        public canSing(): boolean {
            return !this.effectsPreventSing() && !this.isFreshInk && !this.exerted;
        }

        public hasSentinel(): boolean {
            // return this.hasSomeKeyword(KeywordName.Sentinel);
            console.log('CharacterProperties.hasSentinel: always return false!');
            return false;
        }

        public override isLeader(): boolean {
            // return this.isLeaderAttachedToThis();
            throw new Error('CharacterProperties.isLeader: not implemented');
        }

        public isLeaderUnit(): boolean {
            // return this.isLeaderAttachedToThis();
            throw new Error('CharacterProperties.isLeaderUnit: not implemented');
        }

        protected isLeaderAttachedToThis(): boolean {
            // return this.hasOngoingEffect(EffectName.IsLeader);
            throw new Error('CharacterProperties.isLeaderAttachedToThis: not implemented');
        }

        public override isUpgrade(): boolean {
            return this.parentCardRef != null;
        }

        public isInLocation(location: ILocationCard): boolean {
            if (!this.isInPlay()) {
                return false;
            }
            return this.parentLocation?.uuid === location.uuid;
        }

        public isInAnyLocation(): boolean {
            return this.parentLocationRef != null;
        }

        public hasShifted(): boolean {
            return this.shiftZoneRef != null;
        }

        public hasBoosted(): boolean {
            return this.underZone != null && this.underZone.getCards().length > 0;
        }

        // ****************************************** CONSTRUCTOR ******************************************
        // see Card constructor for list of expected args
        public constructor(...args: any[]) {
            super(...args);
            const [Player, cardData] = this.unpackConstructorArgs(...args);

            // Contract.assertTrue(EnumHelpers.isUnit(this.printedType) || this.printedType === CardType.Leader);


            // if (this.hasSomeKeyword(KeywordName.Piloting)) {
            //     Contract.assertNotNullLike(cardData.upgradeHp, `Card ${this.internalName} is missing upgradeHp`);
            //     Contract.assertNotNullLike(cardData.upgradePower, `Card ${this.internalName} is missing upgradePower`);

            //     this.validateCardAbilities(this.pilotingTriggeredAbilities, cardData.pilotText);
            // }

            // this._cardsPlayedThisWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(this.owner.game.stateWatcherRegistrar, this);
            // this._leadersDeployedThisPhaseWatcher = AbilityHelper.stateWatchers.leadersDeployedThisPhase(this.owner.game.stateWatcherRegistrar, this);
            this.defaultAttackAction = new InitiateAttackAction(this.game, this);
        }

        protected override setupDefaultState() {
            super.setupDefaultState();
        }

        protected override initializeStateForAbilitySetup() {
            super.initializeStateForAbilitySetup();
        }

        // ****************************************** PROPERTY HELPERS ******************************************
        public override getWillpower(): number {
            return this.getModifiedStatValue(StatType.Willpower);
        }

        public override getStrength(): number {
            return this.getModifiedStatValue(StatType.Strength);
        }

        public override getSingerValue(): number {
            return this.getModifiedStatValue(StatType.SingerValue);
        }

        public override getQuestValue(): number {
            return this.getModifiedStatValue(StatType.QuestValue);
        }

        public override isUnit(): this is ICharacterCard {
            return this.parentCardRef == null;
        }

        protected override getType(): CardType {
            // if (this.isLeaderAttachedToThis()) {
            //     return CardType.LeaderUnit;
            // }
            return super.getType();
        }

        protected setCaptureZoneEnabled(enabledStatus: boolean) {
            // const zone = enabledStatus ? new CaptureZone(this.game, this.owner, this) : null;
            // this.state.captureZone = zone?.getObjectId();
            throw new Error('CharacterProperties.setCaptureZoneEnabled: not implemented');
        }

        protected setFreshInkEnabled(enabledStatus: boolean) {
            this.freshInk = enabledStatus ? true : null;
        }


        protected override setDamageEnabled(enabledStatus: boolean): void {
            super.setDamageEnabled(enabledStatus);
        }

        protected setUpgradesEnabled(enabledStatus: boolean) {
            throw new Error('CharacterProperties.setUpgradesEnabled: not implemented');
        }

        protected setShiftZoneEnabled(enabledStatus: boolean) {
            const zone = enabledStatus ? new ShiftZone(this.game, this.owner, this) : null;
            this.shiftZoneRef = zone;
        }

        // ***************************************** MISC HELPERS *****************************************
        /**
         * Check if there are any effect restrictions preventing this character from challenging the passed target.
         * Returns true if so.
         */
        public effectsPreventAttack(target: Card) {
            if (this.hasRestriction(AbilityRestriction.Attack)) {
                return true;
            }

            if (this.hasOngoingEffect(EffectName.CannotAttackLocation) && target.isLocation()) {
                return true;
            }

            if (this.hasOngoingEffect(EffectName.CannotAttack)) {
                return true;
            }

            return false;
        }

        public effectsPreventSing() {
            if (this.hasRestriction(AbilityRestriction.Sing)) {
                return true;
            }

            if (this.hasOngoingEffect(EffectName.CannotSing)) {
                return true;
            }

            return false;
        }

        public moveToCaptureZone(targetZone: any) {  // CaptureZone
            // Contract.assertNotNullLike(this.zone, `Attempting to capture card ${this.internalName} before initializing zone`);

            // const prevZone = this.zoneName;
            // this.removeFromCurrentZone();

            // Contract.assertTrue(this.isUnit());
            // targetZone.addCard(this);
            // this.zone = targetZone;

            // this.postMoveSteps(prevZone);
            throw new Error('CharacterProperties.moveToCaptureZone: not implemented');
        }

        public override moveTo(targetZoneName: MoveZoneDestination, initializeCardState: InitializeCardStateOption = InitializeCardStateOption.Initialize, index?: number) {
            const preMoveZone = this.zoneName;

            if (targetZoneName !== ZoneName.Location && this.isInAnyLocation()) {
                this.removeFromLocation();
            }

            if (targetZoneName !== ZoneName.Character && this.hasShifted()) {
                for (const shiftedCharacter of [...this.shiftedCharacterCards]) {
                    shiftedCharacter.moveTo(targetZoneName, initializeCardState);
                }
            }

            // TODO: check the rules and understand what would happen if a boosted card is moved to a non-play zone
            if (!EnumHelpers.isPlay(targetZoneName as any) && this.underZone != null) {
                for (const cardUnder of [...this.underZone.cards]) {
                    cardUnder.moveTo(targetZoneName, initializeCardState);
                }
            }

            super.moveTo(targetZoneName, initializeCardState, index);

            if (this.zoneName === preMoveZone && EnumHelpers.isPlay(this.zoneName)) {
                this.updateStateOnDetach();
            }
        }

        protected updateStateOnDetach() {
            return;
        }

        // ***************************************** ABILITY HELPERS *****************************************
        public override getActions(): PlayerOrCardAbility[] {
            const actions = super.getActions().concat([this.defaultAttackAction, new QuestAction(this.game, this, {})]);

            const _targetCondition = (attachTarget: Card, context: AbilityContext) => {
                return attachTarget.isLocation() && attachTarget.isInPlay() && !(context.source.isCharacter() && context.source.isInLocation(attachTarget));
            };
            actions.push(new MoveToLocationAction(this.game, this, { title: 'MoveToLocationTitle', targetCondition: _targetCondition, originalReadyInksCount: this.game.actionPhaseActivePlayer.readyInksCount }));

            if (this.boostActionAbility) {
                actions.push(this.boostActionAbility);
            }

            // TODO: change this!!! Reckless is different in lorcana
            // If this unit must attack and an attack action is available, return just that action.
            // This is used by cards such as Give In to Your Anger
            if (this.hasOngoingEffect(EffectName.MustAttack) && actions.some((action) => action.isAttackAction() && action.meetsRequirements() === '')) {
                return actions.filter((action) => action.isAttackAction());
            }

            if (this.hasOngoingEffect(EffectName.MustQuest) && actions.some((action) => action.isQuestAction() && action.meetsRequirements() === '')) {
                return actions.filter((action) => action.isQuestAction());
            }

            return actions;
        }

        protected override getAbilityRegistrar(): ICharacterAbilityRegistar<this> {
            const baseRegistrar = super.getAbilityRegistrar() as IInPlayCardAbilityRegistrar<this>;
            return {
                ...baseRegistrar,
                addOnAttackAbility: (properties: Omit<ITriggeredAbilityProps<this>, 'when' | 'aggregateWhen'>) => this.addOnAttackAbility(properties),
                addVanishAbility: () => this.addVanishAbility(),
                addBoostAbility: () => this.addBoostAbility(),
                addWhenQuestTriggeredAbility: (properties: IWhenQuestTriggeredAbilityProps<this>) => this.addWhenQuestTriggeredAbility(properties)
            };
        }

        protected addOnAttackAbility(properties: Omit<ITriggeredAbilityProps<this>, 'when' | 'aggregateWhen'>): void {
            const when: WhenTypeOrStandard = { [StandardTriggeredAbilityType.OnAttack]: true };
            this.addTriggeredAbility({ ...properties, when });
        }

        protected addWhenQuestTriggeredAbility(properties: IWhenQuestTriggeredAbilityProps<this>): TriggeredAbility {
            const ability = this.createTriggeredAbility({
                ...properties, when: {
                    [EventName.OnQuest]: (event, context) => {
                        return event.card === context.source;
                    }
                }
            });
            this.triggeredAbilities = [...this.triggeredAbilities, ability];
            return ability;
        }

        protected addBountyAbility(properties: Omit<ITriggeredAbilityBaseProps<this>, 'canBeTriggeredBy'>): void {
            throw new Error('CharacterProperties.addBountyAbility: not implemented');
            // const bountyKeywords = this.printedKeywords.filter((keyword) => keyword.name === KeywordName.Bounty);
            // const bountyKeywordsWithoutImpl = bountyKeywords.filter((keyword) => !keyword.isFullyImplemented);

            // if (bountyKeywordsWithoutImpl.length === 0) {
            //     const bountyKeywordsWithImpl = bountyKeywords.filter((keyword) => keyword.isFullyImplemented);

            //     if (bountyKeywordsWithImpl.length > 0) {
            //         Contract.fail(`Attempting to add a bounty ability '${properties.title}' to ${this.internalName} but all instances of the Bounty keyword already have a definition`);
            //     }

            //     Contract.fail(`Attempting to add a bounty ability '${properties.title}' to ${this.internalName} but it has no printed instances of the Bounty keyword`);
            // }

            // const bountyAbilityToAssign = bountyKeywordsWithoutImpl[0];

            // // TODO: see if there's a better way using discriminating unions to avoid needing a cast when getting keyword instances
            // Contract.assertTrue(bountyAbilityToAssign instanceof BountyKeywordInstance);
            // bountyAbilityToAssign.setAbilityProps(properties);
        }

        protected addCoordinateAbility(properties: IAbilityPropsWithType<this>): void {
            throw new Error('CharacterProperties.addCoordinateAbility: not implemented');
            // const coordinateKeywords = this.printedKeywords.filter((keyword) => keyword.name === KeywordName.Coordinate);
            // Contract.assertTrue(
            //     coordinateKeywords.length > 0,
            //     `Attempting to add a coordinate ability '${properties.title}' to ${this.internalName} but it has no printed instances of the Coordinate keyword`
            // );

            // const coordinateKeywordsWithoutImpl = coordinateKeywords.filter((keyword) => !keyword.isFullyImplemented);
            // Contract.assertTrue(
            //     coordinateKeywordsWithoutImpl.length > 0,
            //     `Attempting to add a coordinate ability '${properties.title}' to ${this.internalName} but all instances of the Coordinate keyword already have a definition`
            // );

            // const coordinateAbilityToAssign = coordinateKeywordsWithoutImpl[0];

            // // TODO: see if there's a better way using discriminating unions to avoid needing a cast when getting keyword instances
            // Contract.assertTrue(coordinateAbilityToAssign instanceof KeywordWithAbilityDefinition);
            // coordinateAbilityToAssign.setAbilityProps(properties);
        }

        protected addPilotingAbility(properties: IAbilityPropsWithType<this>): void {
            throw new Error('CharacterProprieties.addPilotingAbility: Not implemented');
            // TODO: no piloting in lorcana, use something similar to Shift?

            // this.checkIsShiftable();
            // switch (properties.type) {
            //     case AbilityType.Action:
            //         this.pilotingActionAbilities.push(this.createActionAbility(properties));
            //         break;
            //     case AbilityType.Constant:
            //         this._pilotingConstantAbilities.push(this.createConstantAbility(properties));
            //         break;
            //     case AbilityType.Triggered:
            //         this.pilotingTriggeredAbilities.push(this.createTriggeredAbility(properties));
            //         break;
            //     case AbilityType.ReplacementEffect:
            //         this.pilotingTriggeredAbilities.push(this.createReplacementEffectAbility(properties));
            //         break;
            //     default:
            //         Contract.fail(`Unsupported ability type ${(properties as any).type}`);
            // }
        }

        protected addPilotingConstantAbilityTargetingAttached(properties: Pick<IConstantAbilityProps<this>, 'title' | 'condition' | 'ongoingEffect'>) {
            this.addPilotingAbility({
                type: AbilityType.Constant,
                title: properties.title,
                matchTarget: (card, context) => card === context.source.parentCard,
                targetController: WildcardRelativePlayer.Any,   // this means that the effect continues to work even if the other player gains control of the upgrade
                condition: this.addZoneCheckToGainCondition(properties.condition),
                ongoingEffect: properties.ongoingEffect
            });
        }

        public addPilotingGainKeywordTargetingAttached(properties: any) {  //  : IKeywordPropertiesWithGainCondition<this>  maybe to remove!
            throw new Error('CharacterProperties.addPilotingGainKeywordTargetingAttached: not implemented');
            // const { gainCondition, ...gainedKeywordProperties } = properties;

            // this.addPilotingConstantAbilityTargetingAttached({
            //     title: 'Give keyword to the attached card',
            //     condition: this.addZoneCheckToGainCondition(gainCondition),
            //     ongoingEffect: OngoingEffectLibrary.gainKeyword(gainedKeywordProperties)
            // });
        }

        public addPilotingGainAbilityTargetingAttached(properties: any) {  //  : IAbilityPropsWithGainCondition<this, IUnitCard>  maybe to remove!
            throw new Error('CharacterProperties.addPilotingGainAbilityTargetingAttached: not implemented');
            // const { gainCondition, ...gainedAbilityProperties } = properties;

            // this.addPilotingConstantAbilityTargetingAttached({
            //     title: 'Give ability to the attached card',
            //     condition: this.addZoneCheckToGainCondition(gainCondition),
            //     ongoingEffect: OngoingEffectLibrary.gainAbility(gainedAbilityProperties)
            // });
        }

        public addPilotingGainTriggeredAbilityTargetingAttached(properties: any) {  //  : ITriggeredAbilityPropsWithGainCondition<this, IUnitCard>
            throw new Error('CharacterProperties.addPilotingGainTriggeredAbilityTargetingAttached: not implemented');
            // this.addPilotingGainAbilityTargetingAttached({
            //     type: AbilityType.Triggered,
            //     title: 'Give triggered ability to the attached card',
            //     ...properties
            // });
        }

        public override getTriggeredAbilities(): TriggeredAbility[] {
            if (this.isBlank()) {
                return [];
            }

            // if (EnumHelpers.isUnitUpgrade(this.getType())) {
            //     return this.pilotingTriggeredAbilities;
            // }

            let triggeredAbilities = super.getTriggeredAbilities();

            // add any temporarily registered attack abilities from keywords
            if (this._attackKeywordAbilities !== null) {
                triggeredAbilities = triggeredAbilities.concat(this._attackKeywordAbilities.filter((ability) => ability instanceof TriggeredAbility));
            }
            if (this._whenCapturedKeywordAbilities !== null) {
                triggeredAbilities = triggeredAbilities.concat(this._whenCapturedKeywordAbilities);
            }
            if (this._whenDefeatedKeywordAbilities !== null) {
                triggeredAbilities = triggeredAbilities.concat(this._whenDefeatedKeywordAbilities);
            }
            if (this._whenPlayedKeywordAbilities !== null) {
                triggeredAbilities = triggeredAbilities.concat(this._whenPlayedKeywordAbilities);
            }

            return triggeredAbilities;
        }

        public override getConstantAbilities(): ConstantAbility[] {
            if (this.isBlank()) {
                return [];
            }

            // if (EnumHelpers.isUnitUpgrade(this.getType())) {
            //     return this._pilotingConstantAbilities;
            // }

            let constantAbilities = super.getConstantAbilities();  // EnumHelpers.isUnitUpgrade(this.getType()) ? this._pilotingConstantAbilities : super.getConstantAbilities();

            // add any temporarily registered attack abilities from keywords
            if (this._attackKeywordAbilities !== null) {
                constantAbilities = constantAbilities.concat(
                    this._attackKeywordAbilities.filter((ability) => !(ability instanceof TriggeredAbility))
                        .map((ability) => ability as ConstantAbility)
                );
            }

            // add any registered abilities from keywords effective while in play
            if (this._whileInPlayKeywordAbilities !== null) {
                constantAbilities = constantAbilities.concat(this._whileInPlayKeywordAbilities);
            }

            return constantAbilities;
        }

        protected override updateTriggeredAbilitiesForZone(from: ZoneName, to: ZoneName) {
            super.updateTriggeredAbilityEventsInternal(this.pilotingTriggeredAbilities.concat(this.triggeredAbilities), from, to);
        }

        protected override updateConstantAbilityEffects(from: ZoneName, to: ZoneName): void {
            super.updateConstantAbilityEffectsInternal(this._pilotingConstantAbilities.concat(this.constantAbilities), from, to, true);
        }

        /** Register / un-register the effects for any abilities from keywords */
        protected override updateKeywordAbilityEffects(from: ZoneName, to: ZoneName) {
            // Unregister all effects when moving a card from an arena to a non-arena zone
            // or from a base to an arena
            if ((EnumHelpers.isPlay(from) && !EnumHelpers.isPlay(to))) {
                this.unregisterWhileInPlayKeywordAbilityEffects();
            }

            // Register all effects when moving a card to a base or from a non-arena zone to an arena,
            // this is to support leaders with the Coordinate keyword
            if (!EnumHelpers.isPlay(from) && EnumHelpers.isPlay(to)) {
                this.registerWhileInPlayKeywordAbilityEffects();
            }
        }

        public refreshWhileInPlayKeywordAbilityEffects() {
            this.unregisterWhileInPlayKeywordAbilityEffects();
            this.registerWhileInPlayKeywordAbilityEffects();
        }

        private unregisterWhileInPlayKeywordAbilityEffects() {
            Contract.assertTrue(Array.isArray(this._whileInPlayKeywordAbilities), 'Keyword ability while in play registration was skipped');

            for (const keywordAbility of this._whileInPlayKeywordAbilities) {
                this.removeEffectFromEngine(keywordAbility.registeredEffects);
                keywordAbility.registeredEffects = [];
            }

            this._whileInPlayKeywordAbilities = null;
        }

        private registerWhileInPlayKeywordAbilityEffects() {
            Contract.assertIsNullLike(
                this._whileInPlayKeywordAbilities,
                `Failed to unregister when played abilities from previous play: ${this._whileInPlayKeywordAbilities?.map((ability) => ability.title).join(', ')}`
            );

            this._whileInPlayKeywordAbilities = [];

            // TODO: implement this after OngoingEffectLibrary!
            // throw new Error('CharacterProperties.registerWhileInPlayKeywordAbilityEffects: not implemented');

            // for (const keywordInstance of this.getCoordinateAbilities()) {
            //     const gainedAbilityProps = keywordInstance.abilityProps;

            // TODO: implement this after OngoingEffectLibrary!
            // const coordinateKeywordAbilityProps: IConstantAbilityProps = {
            //     title: `Coordinate: ${gainedAbilityProps.title}`,
            //     condition: (context) => context.player.getArenaUnits().length >= 3 && !keywordInstance.isBlank,  //getPlayCharacters??
            //     ongoingEffect: OngoingEffectLibrary.gainAbility(gainedAbilityProps)
            // };

            // const coordinateKeywordAbility = this.createConstantAbility(coordinateKeywordAbilityProps);
            // coordinateKeywordAbility.registeredEffects = this.addEffectToEngine(coordinateKeywordAbility);

            // this._whileInPlayKeywordAbilities.push(coordinateKeywordAbility);
            // }

            // if (this.hasSomeKeyword(KeywordName.Hidden)) {  //Hidden doesn't exist in Lorcana
            //     const hiddenKeywordAbilityProps: IConstantAbilityProps<this> = {
            //         title: 'Hidden',
            //         condition: (context) => context.source.isInPlay() && this.wasPlayedThisPhase(context.source),
            //         ongoingEffect: AbilityHelper.ongoingEffects.cardCannot(AbilityRestriction.BeAttacked)
            //     };

            //     const hiddenKeywordAbility = this.createConstantAbility(hiddenKeywordAbilityProps);
            //     hiddenKeywordAbility.registeredEffects = this.addEffectToEngine(hiddenKeywordAbility);

            //     this._whileInPlayKeywordAbilities.push(hiddenKeywordAbility);
            // }
        }

        private wasPlayedThisPhase(card: this = this): boolean {
            throw new Error('CharacterProperties.wasPlayedThisPhase: not implemented');
            // try {
            //     return this._cardsPlayedThisWatcher.someCardPlayed((entry) => entry.card === card && entry.inPlayId === card.inPlayId) ||
            //       this._leadersDeployedThisPhaseWatcher.someLeaderDeployed((entry) => entry.card === card);
            // } catch (err) {
            //     return false;
            // }
        }

        // *************************************** KEYWORD HELPERS ***************************************
        /**
         * Checks if the unit currently has any keywords with a "when played" effect and registers them if so.
         * Also adds a listener to remove the registered abilities after the effect resolves.
         */
        public checkRegisterWhenPlayedKeywordAbilities(event: GameEvent) {
            const hasVanish = this.hasSomeKeyword(KeywordName.Vanish);
            const hasBoost = this.hasSomeKeyword(KeywordName.Boost);

            if (!hasVanish && !hasBoost) {
                return;
            }

            Contract.assertIsNullLike(
                this._whenPlayedKeywordAbilities,
                `Failed to unregister when played abilities from previous play: ${this._whenPlayedKeywordAbilities?.map((ability) => ability.title).join(', ')}`
            );

            this._whenPlayedKeywordAbilities = [];

            if (hasVanish) {
                this.addVanishAbility();
            }

            if (hasBoost) {
                this.addBoostAbility();
            }

            event.addCleanupHandler(() => this.unregisterWhenPlayedKeywords());
        }

        // TODO: maybe here I can move the challenger OR the alert!!!
        /**
         * Registers any keywords which need to be explicitly registered for the attack process.
         * These should be unregistered after the end of the attack.
         *
         * Note: Check rule 7.5 to see if a keyword should be here. Only keywords that are
         *      "On Attack" keywords should go here. As of Set 2 (SHD) this is only Restore
         *      and the defeat all shields portion of Saboteur.
         */
        public checkRegisterOnAttackKeywordAbilities(event: GameEvent) {
            // throw new Error('CharacterProperties.checkRegisterOnAttackKeywordAbilities: not implemented');
            // const hasRestore = this.hasSomeKeyword(KeywordName.Restore);
            // const hasSaboteur = this.hasSomeKeyword(KeywordName.Saboteur);

            // if (!hasRestore && !hasSaboteur) {
            //     return;
            // }

            // Contract.assertIsNullLike(
            //     this._attackKeywordAbilities,
            //     `Failed to unregister on attack abilities from previous attack: ${this._attackKeywordAbilities?.map((ability) => ability.title).join(', ')}`
            // );

            // this._attackKeywordAbilities = [];

            // if (hasRestore) {
            //     const restoreAmount = this.getNumericKeywordTotal(KeywordName.Restore);
            //     const restoreProps = Object.assign(this.buildGeneralAbilityProps('keyword_restore'), RestoreAbility.buildRestoreAbilityProperties(restoreAmount));
            //     const restoreAbility = this.createTriggeredAbility(restoreProps);
            //     restoreAbility.registerEvents();
            //     this._attackKeywordAbilities.push(restoreAbility);
            // }

            // if (hasSaboteur) {
            //     const saboteurProps = Object.assign(this.buildGeneralAbilityProps('keyword_saboteur'), SaboteurDefeatShieldsAbility.buildSaboteurAbilityProperties());
            //     const saboteurAbility = this.createTriggeredAbility(saboteurProps);
            //     saboteurAbility.registerEvents();
            //     this._attackKeywordAbilities.push(saboteurAbility);
            // }

            // event.addCleanupHandler(() => this.unregisterAttackKeywords());
        }

        /**
         * Checks if the unit currently has any keywords with a "when defeated" effect and registers them if so.
         * Also adds a listener to remove the registered abilities after the effect resolves.
         */
        public checkRegisterWhenDefeatedKeywordAbilities(event: GameEvent) {
            // throw new Error('CharacterProperties.checkRegisterWhenDefeatedKeywordAbilities: not implemented');
            // const bountyKeywords = this.getBountyKeywords();
            // if (bountyKeywords.length === 0) {
            //     return;
            // }

            // Contract.assertIsNullLike(
            //     this._whenDefeatedKeywordAbilities,
            //     `Failed to unregister when defeated abilities from previous defeat: ${this._whenDefeatedKeywordAbilities?.map((ability) => ability.title).join(', ')}`
            // );

            // this._whenDefeatedKeywordAbilities = this.registerBountyKeywords(bountyKeywords);

            // event.addCleanupHandler(() => this.unregisterWhenDefeatedKeywords());
        }

        /**
         * Checks if the unit currently has any keywords with a "when captured" effect and registers them if so.
         * Also adds a listener to remove the registered abilities after the effect resolves.
         */
        public checkRegisterWhenCapturedKeywordAbilities(event: GameEvent) {
            throw new Error('CharacterProperties.checkRegisterWhenCapturedKeywordAbilities: not implemented');
            // const bountyKeywords = this.getBountyKeywords();
            // if (bountyKeywords.length === 0) {
            //     return;
            // }

            // Contract.assertIsNullLike(
            //     this._whenCapturedKeywordAbilities,
            //     `Failed to unregister when captured abilities from previous capture: ${this._whenCapturedKeywordAbilities?.map((ability) => ability.title).join(', ')}`
            // );

            // this._whenCapturedKeywordAbilities = this.registerBountyKeywords(bountyKeywords);

            // event.addCleanupHandler(() => this.unregisterWhenCapturedKeywords());
        }

        private registerBountyKeywords(bountyKeywords: any): TriggeredAbility[] {  //  : BountyKeywordInstance[]
            throw new Error('CharacterProperties.registerBountyKeywords: not implemented');
            // const registeredAbilities: TriggeredAbility[] = [];

            // for (const bountyKeyword of bountyKeywords) {
            //     const abilityProps = bountyKeyword.abilityProps;

            //     const bountyAbility = new BountyAbility(this.game, this, { ...this.buildGeneralAbilityProps('triggered'), ...abilityProps });

            //     bountyAbility.registerEvents();
            //     registeredAbilities.push(bountyAbility);
            // }

            // return registeredAbilities;
        }

        public addVanishAbility(): TriggeredAbility {
            const vanishKeyword = this.getVanishAbility();

            const vanishAbility = new VanishAbility(this.game, this, { title: this.title + ' ' + this.subtitle, ...this.buildGeneralAbilityProps('keyword_vanish'), ...vanishKeyword.abilityProps });

            vanishAbility.registerEvents();
            this.triggeredAbilities = [...this.triggeredAbilities, vanishAbility];
            return vanishAbility;
        }

        public addBoostAbility(): EffectAbility {
            const boostKeyword = this.getBoostAbility();

            const boostAbility = new BoostAbility(this.game, this, { title: `[Boost] ${boostKeyword.value}<INK_COST>`, boostCost: boostKeyword.value, ...this.buildGeneralAbilityProps('keyword_boost') });

            this.boostActionAbility = boostAbility;
            return boostAbility;
        }

        private getVanishAbility(): VanishKeywordInstance {
            return this.getKeywords().filter((keyword) => keyword.name === KeywordName.Vanish)
                .map((keyword) => keyword as VanishKeywordInstance)[0];
            // .filter((keyword) => keyword.isFullyImplemented);
        }

        private getBoostAbility(): KeywordWithNumericValue {
            return this.getKeywords().filter((keyword) => keyword.name === KeywordName.Boost)
                .map((keyword) => keyword as KeywordWithNumericValue)[0];
        }

        private getBountyKeywords() {
            throw new Error('CharacterProperties.getBountyKeywords: not implemented');
            // return this.getKeywords().filter((keyword) => keyword.name === KeywordName.Bounty)
            //     .map((keyword) => keyword as BountyKeywordInstance)
            //     .filter((keyword) => keyword.isFullyImplemented);
        }

        private getCoordinateAbilities() {
            throw new Error('CharacterProperties.getCoordinateAbilities: not implemented');
            // return this.getKeywords().filter((keyword) => keyword.name === KeywordName.Coordinate)
            //     .map((keyword) => keyword as KeywordWithAbilityDefinition)
            //     .filter((keyword) => keyword.isFullyImplemented);
        }

        public unregisterWhenPlayedKeywords() {
            Contract.assertTrue(Array.isArray(this._whenPlayedKeywordAbilities), 'Keyword ability when played registration was skipped');

            for (const ability of this._whenPlayedKeywordAbilities) {
                if (ability instanceof TriggeredAbility) {
                    ability.unregisterEvents();
                }
            }

            this._whenPlayedKeywordAbilities = null;
        }

        /**
         * Unregisters any keywords which need to be explicitly registered for the attack process.
         * These should be unregistered after the end of the attack.
         */
        public unregisterAttackKeywords() {
            Contract.assertTrue(Array.isArray(this._attackKeywordAbilities), 'Keyword ability attack registration was skipped');

            for (const ability of this._attackKeywordAbilities) {
                if (ability instanceof TriggeredAbility) {
                    ability.unregisterEvents();
                } else {
                    this.removeEffectFromEngine((ability as ConstantAbility).registeredEffects[0]);
                }
            }

            this._attackKeywordAbilities = null;
        }

        public unregisterWhenDefeatedKeywords() {
            Contract.assertTrue(Array.isArray(this._whenDefeatedKeywordAbilities), 'Keyword ability when defeated registration was skipped');

            for (const ability of this._whenDefeatedKeywordAbilities) {
                if (ability instanceof TriggeredAbility) {
                    ability.unregisterEvents();
                }
            }

            this._whenDefeatedKeywordAbilities = null;
        }

        public unregisterWhenCapturedKeywords() {
            Contract.assertTrue(Array.isArray(this._whenCapturedKeywordAbilities), 'Keyword ability when captured registration was skipped');

            for (const ability of this._whenCapturedKeywordAbilities) {
                if (ability instanceof TriggeredAbility) {
                    ability.unregisterEvents();
                }
            }

            this._whenCapturedKeywordAbilities = null;
        }

        // ***************************************** STAT HELPERS *****************************************
        public override addDamage(amount: number, source: IDamageSource): number {
            const damageAdded = super.addDamage(amount, source);

            if (damageAdded > 0) {
                this._expiredLastingEffectChangedRemainingHp = false;
            }

            this.checkDefeated(source);

            return damageAdded;
        }

        public override removeDamage(amount: number): number {
            const removed = super.removeDamage(amount);
            clearPendingDamageDefeatAfterHealIfDamageRemoved(this, this.damage, this.getWillpower(), removed);
            return removed;
        }

        public clearPendingDamageDefeatIfHealedOutOfDangerZone() {
            clearPendingDamageDefeatIfHealedOutOfDangerZoneShared(this, this.damage, this.getWillpower());
        }

        // TODO: FFG has yet to release detailed rules about how effects are used to determine which player defeated a unit,
        // specifically for complex cases like "what if Dodonna effect is keeping a Rebel unit alive and Dodonna is defeated."
        // Need to come through and implement that in the methods below once rules 3.0 comes out.

        /** Checks if the unit has been defeated due to an ongoing effect such as hp reduction */
        public checkDefeatedByOngoingEffect() {
            this.checkDefeated(DefeatSourceType.FrameworkEffect);
        }

        protected checkDefeated(source: IDamageSource | DefeatSourceType.FrameworkEffect) {
            // // if this card can't be defeated by damage (e.g. Chirrut), skip the check  TODO enable this!
            // if (this.hasOngoingEffect(EffectName.CannotBeDefeatedByDamage)) {
            //     return;
            // }

            this.clearPendingDamageDefeatIfHealedOutOfDangerZone();

            if (this.damage >= this.getWillpower() && !this.pendingDefeatFlag) {
                const defeatEvent = new FrameworkDefeatCardSystem({
                    target: this,
                    defeatSource: source,
                    defeatedByExpiringLastingEffect: this._expiredLastingEffectChangedRemainingHp,
                }).generateEvent(
                    this.game.getFrameworkContext(typeof source === 'object' ? source.player : null)
                );

                // add defeat event to window
                this.game.addSubwindowEvents(defeatEvent);

                this.game.queueSimpleStep(() => {
                    const responsiblePlayer = (defeatEvent as any).defeatSource?.player;
                    if (responsiblePlayer) {
                        this.game.addMessage('{0}\'s {1} is banished by {2} due to having no remaining Willpower', this.controller, this, responsiblePlayer);
                    } else {
                        this.game.addMessage('{0}\'s {1} is banished due to having no remaining Willpower', this.controller, this);
                    }
                }, `Log defeat message for ${this.internalName}`);

                // mark that this unit has a defeat pending so that other effects targeting it will not resolve
                this.pendingDefeatFlag = true;
            }

            // Reset the flag becuase at this point we already know if the unit was defeated or not
            this._expiredLastingEffectChangedRemainingHp = false;
        }

        private getAdditionalStatValue(statType: StatType, floor = true, excludeModifiers: string[] = []) {
            const wrappedModifiers = this.getStatModifiers(excludeModifiers);
            const additional = wrappedModifiers.reduce((total, wrappedModifier) => total + wrappedModifier.modifier[statType], 0);

            if (statType === StatType.Strength && this.hasOngoingEffect(EffectName.StrengthFloor)) {
                return Math.max(additional, 0);
            }

            return additional;
        }

        private getOriginalStatValue(statType: StatType, excludeModifiers: string[] = []) {
            const baseStatValue = StatsModifierWrapper.fromPrintedValues(this);
            return baseStatValue.modifier[statType];
        }

        private getKeywordStatValue(statType: StatType) {
            if (statType === StatType.SingerValue) {
                return this.getNumericKeywordTotal(KeywordName.Singer);
            }

            return null;
        }

        private getModifiedStatValue(statType: StatType, floor = true, excludeModifiers: string[] = []) {
            const stat = this.getAdditionalStatValue(statType, floor, excludeModifiers) + (this.getKeywordStatValue(statType) || this.getOriginalStatValue(statType, excludeModifiers));

            return floor ? Math.max(0, stat) : stat;
        }

        // TODO: add a summary method that logs these modifiers (i.e., the names, amounts, etc.)
        private getStatModifiers(exclusions: (string[] | ((effect: OngoingCardEffect) => boolean)) = []): StatsModifierWrapper[] {
            let rawEffects: OngoingCardEffect[];
            if (typeof exclusions === 'function') {
                rawEffects = this.getOngoingEffects().filter((effect) => !exclusions(effect));
            } else {
                rawEffects = this.getOngoingEffects().filter((effect) => !exclusions.includes(effect.type));
            }

            const modifierEffects: OngoingCardEffect[] = rawEffects.filter((effect) => effect.type === EffectName.ModifyStats);
            const wrappedStatsModifiers = modifierEffects.map((modifierEffect) => StatsModifierWrapper.fromEffect(modifierEffect, this));

            // exclusions.includes('challenger')
            // Check if exclusions is a string or array of strings and does NOT include 'challenger'
            let excludeChallenger = false;
            if (typeof exclusions === 'string') {
                excludeChallenger = exclusions === 'challenger';
            } else if (Array.isArray(exclusions)) {
                excludeChallenger = exclusions.includes('challenger');
            }
            if (this.isInPlay() && !this.isShifted() && !excludeChallenger) {
                const challengerAmount = this.getNumericKeywordTotal(KeywordName.Challenger);
                if (this.isAttacking() && challengerAmount > 0) {
                    const challengerModifier = { strength: challengerAmount, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 };
                    wrappedStatsModifiers.push(new StatsModifierWrapper(challengerModifier, 'Challenger', false, this.type));
                }
            }

            return wrappedStatsModifiers;
        }


        // eslint-disable-next-line @typescript-eslint/no-empty-function
        public override checkIsShiftable(): void { }

        /**
         *  This should only be called if a unit is a Pilot or has some other ability that lets it attach as an upgrade
         * @param {Card} targetCard The card that this would be attached to
         * @param {AbilityContext} context The ability context
         * @param {Player} controller The controller of this card
         * @returns True if this is allowed to attach to the targetCard; false otherwise
         */
        public canShift(targetCard: Card, context: AbilityContext, controller: Player = this.controller): boolean {  // TODO: maybe convert this to canShift?
            this.checkIsShiftable();
            if (!targetCard.isCharacter() || (this.attachCondition && !this.attachCondition(targetCard))) {
                return false;
            }

            return true;

            // Contract.assertTrue(this.canBeUpgrade);
            // if (targetCard.isUnit()) {
            //     if (context.playType === PlayType.Piloting && this.hasSomeKeyword(KeywordName.Piloting)) {
            //         // This is needed for abilities that let you play Pilots from the opponent's discard
            //         const canPlayFromAnyZone = (context.ability as PlayUpgradeAction).canPlayFromAnyZone;
            //         return targetCard.canAttachPilot(this) && (targetCard.controller === controller || canPlayFromAnyZone);
            //     } else if (this.hasSomeTrait(Trait.Pilot)) {
            //         return targetCard.canAttachPilot(this);
            //     }
            // }
            // // TODO: Handle Phantom II and Sidon Ithano
            // return false;
        }

        /**
         * Checks if a pilot can be attached to this unit
         * @param {ICharacterCard} pilot The pilot card that would be attached to this unit
         * @returns True if a Pilot can be attached to this unit; false otherwise
         */
        public canAttachPilot(pilot: ICharacterCard): boolean {
            throw new Error('CharacterProperties.canAttachPilot: not implemented');
            // if (!this.hasSomeTrait(Trait.Vehicle)) {
            //     return false;
            // }

            // // Check if the card can be played with Piloting ignoring the pilot limit,
            // // for example "R2-D2, Artooooooooo"
            // if (pilot.hasOngoingEffect(EffectName.CanBePlayedWithPilotingIgnoringPilotLimit)) {
            //     return true;
            // }

            // // Calculate the pilot limit of the card applying all the modifiers
            // const pilotCount = this.upgrades
            //     .reduce((count, upgrade) => (upgrade.hasSomeTrait(Trait.Pilot) ? count + 1 : count), 0);
            // const pilotLimit = this.getOngoingEffectValues<PilotLimitModifier>(EffectName.ModifyPilotLimit)
            //     .reduce((limit, modifier) => limit + modifier.amount, 1);

            // // Ensure that the card doesn't already have the maximum number of pilots
            // return pilotCount < pilotLimit;
        }

        /**
         * Removes an upgrade from this card's upgrade list
         * @param upgrade
         */
        public unattachUpgrade(upgrade: any, event = null) {  //  : IUpgradeCard
            throw new Error('CharacterProperties.unattachUpgrade: not implemented');
            // this.assertPropertyEnabledForZone(this.state.upgrades, 'upgrades');
            // this.state.upgrades = this.state.upgrades.filter((card) => card.uuid !== upgrade.uuid);
            // if (upgrade.getPrintedHp() !== 0) {
            //     this._lastPlayerToModifyHp = event?.context?.ability ? event.context.ability.controller : upgrade.owner;
            // }
        }


        public unshiftCharacter(character: ICharacterCard, event: GameEvent) {
            throw new Error('CharacterProperties.unshiftCharacter: not implemented');
            // this.assertPropertyEnabledForZone(this.state.shiftedCharacterCard, 'shiftedCharacterCard');
            // this.state.shiftedCharacterCard = undefined;
        }

        /**
         * Add the passed Character card to this card's shiftingCharacterCard. The Shifting and Shifter must be in the same Zone(PlayZone).
         * @param {ICharacterCard} character The shifting character card.
         */
        public shiftCharacter(character: ICharacterCard) {
            this.assertPropertyEnabledForZone(this.shiftZoneRef, 'shiftZone');
            Contract.assertEqual(character.zoneName, this.zoneName);
            Contract.assertTrue(this.zone.hasCard(character));

            const prevZone = this.zoneName;
            (character as CharacterCard).removeFromCurrentZone();
            this.shiftZone.addCard(character);
            (character as CharacterCard).zone = this.shiftZone;

            (character as CharacterCard).postMoveSteps(prevZone);
            // Disable shiftedCharacterCard - Maybe no need as the shifted character moves to the shift zone(not in play!)
        }

        public shiftTo(shiftedCharacterCard: ICharacterCard, entersExerted?: boolean) {
            // this - is Aladdin Heroic Outlaw
            // newParentCard/shiftedCharacterCard is Aladdin Street Rat
            shiftedCharacterCard.checkIsShiftable();
            Contract.assertTrue(shiftedCharacterCard.isCharacter());

            // this assert needed for type narrowing or else the moveTo fails
            Contract.assertTrue(shiftedCharacterCard.zoneName === ZoneName.Character);

            // Get the index of the shifted character card in the character zone
            const shiftedCharacterIndex = (shiftedCharacterCard.zone as SimpleZone).getCardIndex(shiftedCharacterCard);
            this.moveTo(
                shiftedCharacterCard.zoneName,
                EnumHelpers.isPlay(this.zoneName) ? InitializeCardStateOption.DoNotInitialize : InitializeCardStateOption.Initialize,
                shiftedCharacterIndex
            );

            // If entersExerted is provided (from Bodyguard prompt), use it; otherwise copy from shifted character
            if (entersExerted !== undefined) {
                this.exerted = entersExerted;
            } else {
                this.exerted = shiftedCharacterCard.exerted;
            }
            this.freshInk = shiftedCharacterCard.isFreshInk;
            this.damageValue = shiftedCharacterCard.damage;
            this.parentLocation = shiftedCharacterCard.parentLocation;

            // by distinghuish them with:
            // 1. Having gainAbilitySource pointing to the card that gave them the ability and/or
            // 2. Having printedAbility false

            // Transfer ongoing effects from other sources to the new shifted character
            // This ensures duration tracking works correctly and removes them from the covered card.
            // Post K.9: GameObject.ongoingEffects stores OngoingCardEffect wrappers directly,
            // so we iterate them and operate on each wrapper without an extra .find() lookup.
            for (const effectWrapper of shiftedCharacterCard.getOngoingEffectsNotPersistent()) {
                // If the effect was targeting the shifted character directly, retarget it
                if (effectWrapper.hasTarget(shiftedCharacterCard as any)) {
                    effectWrapper.removeTarget(shiftedCharacterCard as any);
                }
                if (effectWrapper.matchTarget === shiftedCharacterCard) {
                    effectWrapper.matchTarget = this as any;
                    if (effectWrapper.ongoingEffect) {
                        effectWrapper.ongoingEffect.matchTarget = this as any;
                    }
                }

                if (!effectWrapper.hasTarget(this as any)) {
                    effectWrapper.addTarget(this as any);
                }
            }

            for (const character of [...(shiftedCharacterCard.shiftZone?.cards ?? [])]) {
                (character as CharacterCard).removeFromCurrentZone();
                this.shiftZone.addCard(character);
                (character as CharacterCard).zone = this.shiftZone;
                (character as CharacterCard).parentCard = this;
            }

            for (const cardUnder of [...(shiftedCharacterCard.underZone?.cards ?? [])]) {
                cardUnder.zone.removeCard(cardUnder);
                this.putCardUnder(cardUnder);
            }

            (shiftedCharacterCard as CharacterCard).updateStateOnShift();

            if (this.attachCondition) {
                Contract.assertTrue(this.attachCondition(shiftedCharacterCard));
            }

            this.shiftCharacter(shiftedCharacterCard);
            (shiftedCharacterCard as CharacterCard).parentCard = this;
        }

        public moveToLocation(location: ILocationCard) {
            Contract.assertTrue(location.isLocation());

            if (this.isInAnyLocation()) {
                this.removeFromLocation();
            }

            this.parentLocation = location;
            location.addCharacter(this);
        }

        public removeFromLocation() {
            Contract.assertTrue(this.parentLocation !== null);
            this.parentLocation.removeCharacter(this);
            this.parentLocation = null;
        }

        protected override updateStateOnShift() {
            this.setActiveAttackEnabled(false);
            this.setDamageEnabled(false);
            this.setExertEnabled(false);
            // this.setUpgradesEnabled(false);
            // this.setCaptureZoneEnabled(false);
            this.setShiftZoneEnabled(false);
            this.setUnderZoneEnabled(false);
        }

        public override hasCardUnder(): boolean {
            return super.hasCardUnder() || this.shiftZone?.getCards().length > 0;
        }

        public override getCardsUnder(): Card[] {
            return super.getCardsUnder().concat(this.shiftZone?.getCards() ?? []);
        }

        public override numberOfCardsUnder(): number {
            return super.numberOfCardsUnder() + this.shiftZone?.getCards().length ?? 0;
        }

        public getMaxCharacterAttackLimit(): number {
            let attackLimit = 1;
            if (this.hasOngoingEffect(EffectName.CanAttackMultipleUnitsSimultaneously)) {
                for (const ongoingEffect of this.getOngoingEffectValues(EffectName.CanAttackMultipleUnitsSimultaneously)) {
                    if (ongoingEffect.amount > attackLimit) {
                        attackLimit = ongoingEffect.amount;
                    }
                }
            }
            return attackLimit;
        }

        protected override buildKeywordsSummary() {
            return super.buildKeywordsSummary().map((k) => ({
                ...k,
                // Boost is activated from the keyword badge; attach its UUID so the
                // client can wire it up without a separate cardAbilities entry.
                ...(k.name === KeywordName.Boost && this.boostActionAbility
                    ? { abilityUuid: this.boostActionAbility.uuid }
                    : {}),
            }));
        }

        public override getSummary(activePlayer: Player, overrideHidden: boolean = false) {
            if (this.isInPlay()) {
                // const hasSentinel = this.hasSomeKeyword(KeywordName.Sentinel);
                // const isHidden = !hasSentinel && this.hasSomeKeyword(KeywordName.Hidden) && this.wasPlayedThisPhase();

                return {
                    ...super.getSummary(activePlayer, overrideHidden),
                    strength: this.getOriginalStatValue(StatType.Strength),  // this.getStrength(),
                    willpower: this.getOriginalStatValue(StatType.Willpower),  // this.getWillpower(),
                    additionalStrength: this.getAdditionalStatValue(StatType.Strength, true, ['challenger']),
                    additionalWillpower: this.getAdditionalStatValue(StatType.Willpower),
                    singerValue: this.getOriginalStatValue(StatType.SingerValue),
                    additionalSingerValue: this.getAdditionalStatValue(StatType.SingerValue),
                    questValue: this.getQuestValue(),
                    freshInk: this.freshInk,
                    keywords: this.buildKeywordsSummary(),
                    // sentinel: hasSentinel,
                    // hidden: isHidden,
                    shiftedCharacterIds: this.shiftedCharacterCards?.map((card) => card.uuid) || undefined,
                    parentLocationId: this.parentLocation?.uuid,
                    isAttacker: this.isInPlay() && this.isCharacter() && (this.isAttacking() || this.controller.getAttackerHighlightingState(this)),
                    isDefender: this.isInPlay() && this.isCharacter() && this.isDefending(),
                };
            }

            return {
                ...super.getSummary(activePlayer, overrideHidden),
                freshInk: this.freshInk,
            };
        }

        public override getCardState(): any {
            if (this.isInPlay()) {
                return {
                    ...super.getCardState(),
                    freshInk: this.freshInk,
                    shiftedCharacters: this.shiftedCharacterCards || undefined
                };
            }
        }

        public override addOngoingEffect(ongoingEffect: OngoingCardEffect): void {
            if (ongoingEffect.type === EffectName.ModifyStats && ongoingEffect?.getValue(this)?.hp !== 0) {
                this.lastPlayerToModifyHpRef = ongoingEffect.context.source.controller;
                this._expiredLastingEffectChangedRemainingHp = false;
            }
            super.addOngoingEffect(ongoingEffect);
        }

        public override removeOngoingEffect(ongoingEffect: OngoingCardEffect): void {
            if (ongoingEffect.type === EffectName.ModifyStats && ongoingEffect?.getValue(this)?.hp !== 0) {
                if (this.game.currentAbilityResolver?.context?.player) {
                    this.lastPlayerToModifyHpRef = this.game.currentAbilityResolver.context.player;
                }

                this._expiredLastingEffectChangedRemainingHp = ongoingEffect.context.ongoingEffect?.isLastingEffect ?? false;
            }
            super.removeOngoingEffect(ongoingEffect);
        }

        // protected override afterSetState(oldState) {
        //     super.afterSetState(oldState);
        //     // STATE: I don't wholly trust this covers all cases, but it's a good start at least.
        //     if (oldState.zone?.uuid !== this.zone?.uuid) {
        //         const oldZone = this.game.gameObjectManager.get<Zone>(oldState.zone);
        //         this.movedFromZone = oldZone?.name;
        //         this.resolveAbilitiesForNewZone();
        //     }
        // }
    }

    return AsCharacter;
}

