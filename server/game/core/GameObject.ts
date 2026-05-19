import type { AbilityContext } from './ability/AbilityContext';
import { AbilityRestriction, Duration, EffectName, Stage } from './Constants';
import type Game from './Game';
import type { Player } from './Player';
import type { Card } from './card/Card';
import type { IGameObjectBaseState } from './GameObjectBase';
import { GameObjectBase } from './GameObjectBase';
import type { Restriction } from './ongoingEffect/effectImpl/Restriction';
import type { OngoingCardEffect } from './ongoingEffect/OngoingCardEffect';
import { registerStateBase } from './state/class-decorators';
import { statePrimitive, stateRefArray } from './state/state-decorators';

export interface IGameObjectState extends IGameObjectBaseState {
    id: string;
    nameField: string;
}

// TODO: Rename to TargetableGameObject? Or something to imply this is a object with effects (as opposed to an Ability).
@registerStateBase()
export abstract class GameObject<T extends IGameObjectState = IGameObjectState> extends GameObjectBase<T> {
    @stateRefArray<OngoingCardEffect>() private accessor ongoingEffects: OngoingCardEffect[] = [];

    @statePrimitive() public accessor id: string = '';
    @statePrimitive() protected accessor nameField: string = '';

    public get name() {
        return this.nameField;
    }

    public constructor(
        game: Game,
        name: string,
        id?: string
    ) {
        super(game);

        this.id = id ?? name;
        this.nameField = name;
    }

    public addOngoingEffect(ongoingEffect: OngoingCardEffect) {
        this.ongoingEffects = [...this.ongoingEffects, ongoingEffect];
    }

    public removeOngoingEffect(ongoingEffect: OngoingCardEffect) {
        this.ongoingEffects = this.ongoingEffects.filter((e) => e !== ongoingEffect);
    }

    public removeOngoingEffects(type: EffectName) {
        this.ongoingEffects = this.ongoingEffects.filter((e) => e.type !== type);
    }

    public getOngoingEffectValues<V = any>(type: EffectName): V[] {
        const filteredEffects = this.getOngoingEffects().filter((ongoingEffect) => ongoingEffect.type === type);
        return filteredEffects.map((ongoingEffect) => ongoingEffect.getValue(this));
    }

    public getOngoingEffectSources(type: EffectName): Card[] {
        const filteredEffects = this.getOngoingEffects().filter((ongoingEffect) => ongoingEffect.type === type);
        return filteredEffects.map((ongoingEffect) => ongoingEffect.context.source);
    }

    public hasOngoingEffect(type: EffectName) {
        return this.getOngoingEffectValues(type).length > 0;
    }

    /**
     * Returns true if the card has any ability restriction matching the given name. Restriction names
     * can be a value of {@link AbilityRestriction} or an arbitrary string such as a card name.
     */
    public hasRestriction(actionType: string, context?: AbilityContext) {
        return this.getOngoingEffectValues<Restriction>(EffectName.AbilityRestrictions).some((restriction) =>
            restriction.isMatch(actionType, context)
        );
    }

    /**
     * Returns true if this game object has the given ability permission.
     * Permissions grant the ability to do something normally not allowed (e.g. ink from discard).
     */
    public hasPermission(permission: string): boolean {
        return this.getOngoingEffectValues<string>(EffectName.AbilityPermissions).includes(permission);
    }

    public getShortSummary() {
        return {
            id: this.id,
            name: this.name,
            uuid: this.uuid
        };
    }

    public canBeTargeted(context: AbilityContext, selectedCards: GameObject | GameObject[] = []) {
        if (this.hasRestriction(AbilityRestriction.AbilityTarget, context)) {
            return false;
        }
        let targets = selectedCards;
        if (!Array.isArray(targets)) {
            targets = [targets];
        }

        targets = targets.concat(this);
        // let targetingCost = context.player.getTargetingCost(context.source, targets);

        if (context.stage === Stage.PreTarget || context.stage === Stage.Cost) {
            // We haven't paid the cost yet, so figure out what it will cost to play this so we can know how much fate we'll have available for targeting
            let resourceCost = 0;
            // @ts-expect-error
            if (context.ability.getAdjustedCost) {
                // we only want to consider the ability cost, not the card cost
                // @ts-expect-error
                resourceCost = context.ability.getAdjustedCost(context);
            }

            // return (context.player.readyResourceCount >= targetingCost);
        } else if (context.stage === Stage.Target || context.stage === Stage.Effect) {
            // We paid costs first, or targeting has to be done after costs have been paid
            // return (context.player.readyResourceCount >= targetingCost);
        }

        return true;
    }

    public getShortSummaryForControls(activePlayer: Player): any {
        return this.getShortSummary();
    }

    public mostRecentOngoingEffect(type: EffectName) {
        const effects = this.getOngoingEffectValues(type);
        return effects[effects.length - 1];
    }

    protected getOngoingEffects() {
        const suppressEffects = this.ongoingEffects.filter((ongoingEffect) => ongoingEffect.type === EffectName.SuppressEffects);
        const suppressedEffects = suppressEffects.reduce((array, ongoingEffect) => array.concat(ongoingEffect.getValue(this)), []);
        return this.ongoingEffects.filter((ongoingEffect) => !suppressedEffects.includes(ongoingEffect));
    }

    public getOngoingEffectsNotPersistent(): OngoingCardEffect[] {  // source: Card
        // return this.ongoingEffects.filter((ongoingEffect) => ongoingEffect.context.source.uuid !== this.uuid);
        return this.ongoingEffects.filter((ongoingEffect) => ongoingEffect.duration !== Duration.Persistent);
    }

    public isPlayer(): this is Player {
        return false;
    }

    public isCard(): this is Card {
        return false;
    }
}
