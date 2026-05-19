import { FrameworkDefeatCardSystem } from '../../../gameSystems/FrameworkDefeatCardSystem';
import type { IDamageSource } from '../../../IDamageOrDefeatSource';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { Zone } from '../../../Interfaces';
import type { MoveZoneDestination, Play } from '../../Constants';
import { EffectName, EventName, KeywordName, StatType, ZoneName } from '../../Constants';
import type Game from '../../Game';
import type { GameObjectId } from '../../GameObjectBase';
import StatsModifierWrapper from '../../ongoingEffect/effectImpl/StatsModifierWrapper';
import type { Player } from '../../Player';
import type { IInPlayCard, IInPlayCardState, InPlayCardConstructor } from '../baseClasses/InPlayCard';
import {
    clearPendingDamageDefeatAfterHealIfDamageRemoved,
    clearPendingDamageDefeatIfHealedOutOfDangerZone as clearPendingDamageDefeatIfHealedOutOfDangerZoneShared,
} from '../pendingDamageDefeatClear';
import { InitializeCardStateOption } from '../Card';
import type { Card } from '../Card';
import type { ICharacterCard } from './CharacterProperties';
import { WithDamage, type ICardWithDamageProperty } from './Damage';
import type { ICardWithPrintedMoveCostProperty } from './PrintedMoveCost';
import { WithPrintedMoveCost } from './PrintedMoveCost';
import { WithPrintedQuestValue, type ICardWithPrintedQuestValueProperty } from './PrintedQuestValue';
import * as Contract from '../../utils/Contract';
import { stateValue } from '../../state/state-decorators';
import type { IOngoingCardEffect } from '../../ongoingEffect/IOngoingCardEffect';
import { WithUnderZone, type ICardWithUnderZoneProperty } from './UnderZone';
import * as EnumHelpers from '../../utils/EnumHelpers';
import type { GameEvent } from '../../event/GameEvent';
import type { KeywordWithNumericValue } from '../../ability/KeywordInstance';
import { BoostAbility } from '../../../abilities/keyword/BoostAbility';
import type { EffectAbility } from '../../ability/EffectAbility';
import type { PlayerOrCardAbility } from '../../ability/PlayerOrCardAbility';

export interface ILocationPropertiesCardState extends IInPlayCardState {
    charactersInRefs: GameObjectId<ICharacterCard>[] | null;
}

export interface ILocationCard extends IInPlayCard, ICardWithDamageProperty, ICardWithPrintedMoveCostProperty, ICardWithPrintedQuestValueProperty, ICardWithUnderZoneProperty {
    get defaultZone(): Play;
    readonly charactersIn: ICharacterCard[];
    addCharacter(character: ICharacterCard);
    removeCharacter(character: ICharacterCard);
    emptyLocation();
    numberOfCharactersIn(): number;
    checkRegisterWhenPlayedKeywordAbilities(event: GameEvent): void;
    getNumericKeywordTotal(keywordName: KeywordName.Resist): number | null;
    addBoostAbility(): EffectAbility;
    clearPendingDamageDefeatIfHealedOutOfDangerZone(): void;
    checkDefeatedByOngoingEffect(): void;
}


export function WithLocationProperties<TBaseClass extends InPlayCardConstructor<TState>, TState extends IInPlayCardState>(BaseClass: TBaseClass) {
    // create a "base" class that has the damage, hp, and power properties from other mixins
    const StatsAndDamageClass = WithUnderZone(WithDamage(WithPrintedMoveCost(WithPrintedQuestValue(BaseClass))));

    return class AsLocation extends (StatsAndDamageClass as typeof StatsAndDamageClass & InPlayCardConstructor<TState & ILocationPropertiesCardState>) implements ILocationCard {
        public static registerRulesListeners(game: Game) {
            game.on(EventName.OnLocationEntersPlay + ':postResolve', (event) => {
                const card = event.card as Card;
                if (card.isLocation()) {
                    card.checkRegisterWhenPlayedKeywordAbilities(event);
                }
            });
        }

        // ************************************* FIELDS AND PROPERTIES *************************************

        protected boostActionAbility: EffectAbility;
        private expiredLastingEffectChangedRemainingHp = false;

        @stateValue<GameObjectId<ICharacterCard>[] | null>() protected accessor charactersInRefs: GameObjectId<ICharacterCard>[] | null = null;

        public get defaultZone(): ZoneName.Location {
            return ZoneName.Location;
        }

        public get charactersIn(): ICharacterCard[] {
            const refs = this.charactersInRefs;
            this.assertPropertyEnabledForZone(refs, 'charactersIn');
            if (refs == null) {
                // assertPropertyEnabledForZone throws on null; this branch is unreachable but
                // satisfies TS narrowing without using a non-null assertion.
                return [];
            }
            return refs.map((x) => this.game.gameObjectManager.get(x));
        }

        public addCharacter(character: ICharacterCard) {
            Contract.assertTrue(character.isCharacter());
            const refs = this.charactersInRefs;
            this.assertPropertyEnabledForZone(refs, 'charactersIn');
            if (refs == null) {
                return;
            }
            refs.push(character.getObjectId());
        }

        public removeCharacter(character: ICharacterCard) {
            Contract.assertTrue(character.isCharacter());
            const refs = this.charactersInRefs;
            this.assertPropertyEnabledForZone(refs, 'charactersIn');
            if (refs == null) {
                return;
            }
            // GameObjectId is just the uuid string — direct equality.
            this.charactersInRefs = refs.filter((id) => id !== character.uuid);
        }

        public emptyLocation() {
            for (const character of this.charactersIn) {
                character.removeFromLocation();
            }
        }

        public numberOfCharactersIn(): number {
            return this.charactersIn.length;
        }

        // ****************************************** CONSTRUCTOR ******************************************
        public constructor(...args: any[]) {
            super(...args);
            const [Player, cardData] = this.unpackConstructorArgs(...args);

            // this._cardsPlayedThisWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(this.owner.game.stateWatcherRegistrar, this);  ???
        }

        protected override setupDefaultState() {
            super.setupDefaultState();
            this.charactersInRefs = null;
        }

        protected override initializeStateForAbilitySetup() {
            super.initializeStateForAbilitySetup();
            this.boostActionAbility = null;
        }

        // ****************************************** PROPERTY HELPERS ******************************************
        public override getWillpower(): number {
            return this.getModifiedStatValue(StatType.Willpower);
        }

        public override getMoveCost(): number {
            return this.getModifiedStatValue(StatType.MoveCost);
        }

        public override getQuestValue(): number {
            return this.getModifiedStatValue(StatType.QuestValue);
        }

        protected setCharactersInEnabled(enabledStatus: boolean) {
            this.charactersInRefs = enabledStatus ? [] : null;
        }

        // ***************************************** MISC HELPERS *****************************************


        public override moveTo(targetZoneName: MoveZoneDestination, initializeCardState: InitializeCardStateOption = InitializeCardStateOption.Initialize) {
            if (!EnumHelpers.isPlay(targetZoneName as any) && this.underZone != null) {
                for (const cardUnder of [...this.underZone.cards]) {
                    cardUnder.moveTo(targetZoneName, initializeCardState);
                }
            }

            if (!EnumHelpers.isPlay(targetZoneName as any) && this.isInPlay()) {
                this.emptyLocation();
            }

            super.moveTo(targetZoneName, initializeCardState);

            // if (this.zoneName === preMoveZone && EnumHelpers.isPlay(this.zoneName)) {
            //     this.updateStateOnDetach();
            // }
        }

        // ***************************************** ABILITY HELPERS *****************************************

        public checkRegisterWhenPlayedKeywordAbilities(event: GameEvent) {
            if (!this.hasSomeKeyword(KeywordName.Boost)) {
                return;
            }
            this.addBoostAbility();
        }

        public addBoostAbility(): EffectAbility {
            const boostKeyword = this.getBoostKeyword();
            const boostAbility = new BoostAbility(this.game, this, {
                title: `[Boost] ${boostKeyword.value}<INK_COST>`,
                boostCost: boostKeyword.value,
                ...this.buildGeneralAbilityProps('keyword_boost')
            });
            this.boostActionAbility = boostAbility;
            return boostAbility;
        }

        private getBoostKeyword(): KeywordWithNumericValue {
            return this.getKeywords().filter((keyword) => keyword.name === KeywordName.Boost)
                .map((keyword) => keyword as KeywordWithNumericValue)[0];
        }

        public override getActions(): PlayerOrCardAbility[] {
            const actions = super.getActions();
            if (this.boostActionAbility) {
                actions.push(this.boostActionAbility);
            }
            return actions;
        }

        // ***************************************** STAT HELPERS *****************************************
        public override addDamage(amount: number, source: IDamageSource): number {
            const damageAdded = super.addDamage(amount, source);

            if (damageAdded > 0) {
                this.expiredLastingEffectChangedRemainingHp = false;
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

        /** Checks if the location has been defeated due to an ongoing effect such as Willpower reduction */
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
                    defeatedByExpiringLastingEffect: this.expiredLastingEffectChangedRemainingHp,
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
                }, `Log banish message for ${this.internalName}`);

                // mark that this location has a banish pending so that other effects targeting it will not resolve
                this.pendingDefeatFlag = true;
            }

            // Reset the flag becuase at this point we already know if the location was defeated or not
            this.expiredLastingEffectChangedRemainingHp = false;
        }

        private getAdditionalStatValue(statType: StatType, floor = true, excludeModifiers: string[] = []) {
            const wrappedModifiers = this.getStatModifiers(excludeModifiers);
            return wrappedModifiers.reduce((total, wrappedModifier) => total + wrappedModifier.modifier[statType], 0);
        }

        private getOriginalStatValue(statType: StatType) {
            const baseStatValue = StatsModifierWrapper.fromPrintedValues(this);
            return baseStatValue.modifier[statType];
        }

        private getModifiedStatValue(statType: StatType, floor = true, excludeModifiers: string[] = []) {
            const wrappedModifiers = this.getStatModifiers(excludeModifiers);

            const baseStatValue = StatsModifierWrapper.fromPrintedValues(this);

            const stat = wrappedModifiers.reduce((total, wrappedModifier) => total + wrappedModifier.modifier[statType], baseStatValue.modifier[statType]);

            return floor ? Math.max(0, stat) : stat;
        }

        private getStatModifiers(exclusions: (string[] | ((effect: IOngoingCardEffect) => boolean)) = []): StatsModifierWrapper[] {
            let rawEffects: IOngoingCardEffect[];
            if (typeof exclusions === 'function') {
                rawEffects = this.getOngoingEffects().filter((effect) => !exclusions(effect));
            } else {
                rawEffects = this.getOngoingEffects().filter((effect) => !exclusions.includes(effect.type));
            }

            const modifierEffects: IOngoingCardEffect[] = rawEffects.filter((effect) => effect.type === EffectName.ModifyStats);
            const wrappedStatsModifiers = modifierEffects.map((modifierEffect) => StatsModifierWrapper.fromEffect(modifierEffect, this));

            return wrappedStatsModifiers;
        }


        protected override buildKeywordsSummary() {
            return super.buildKeywordsSummary().map((k) => ({
                ...k,
                ...(k.name === KeywordName.Boost && this.boostActionAbility
                    ? { abilityUuid: this.boostActionAbility.uuid }
                    : {}),
            }));
        }

        // ***************************************** ----- ----- ----- *****************************************
        public override getSummary(activePlayer: Player, overrideHidden: boolean = false) {
            if (this.isInPlay()) {
                return {
                    ...super.getSummary(activePlayer, overrideHidden),
                    moveCost: this.getOriginalStatValue(StatType.MoveCost),
                    willpower: this.getOriginalStatValue(StatType.Willpower),
                    additionalMoveCost: this.getAdditionalStatValue(StatType.MoveCost),
                    additionalWillpower: this.getAdditionalStatValue(StatType.Willpower),
                    questValue: this.getQuestValue(),
                    keywords: this.buildKeywordsSummary(),
                    charactersInIds: this.charactersIn?.map((card) => card.uuid) || undefined,
                    isDefender: this.isInPlay() && this.isDefending(),
                };
            }

            return {
                ...super.getSummary(activePlayer, overrideHidden),
                moveCost: this.getOriginalStatValue(StatType.MoveCost)
            };
        }

        public override getCardState(): any {
            if (this.isInPlay()) {
                return {
                    ...super.getCardState(),
                    charactersIn: this.charactersIn || undefined
                };
            }
        }

        protected override afterSetState(oldState) {
            super.afterSetState(oldState);
            // STATE: I don't wholly trust this covers all cases, but it's a good start at least.
            if (oldState.zone?.uuid !== this.zone?.uuid) {
                const oldZone = this.game.gameObjectManager.get<Zone>(oldState.zone);
                this.movedFromZone = oldZone?.name;
                this.resolveAbilitiesForNewZone();
            }
        }
    };
}