import type Game from '../Game';
import { GameObject, type IGameObjectState } from '../GameObject';
import type { IOngoingEffectFactory } from '../../Interfaces';
import { Duration, WildcardZoneName } from '../Constants';
import type { OngoingEffect } from './OngoingEffect';
import * as Helpers from '../utils/Helpers';
import { registerState, registerStateBase } from '../state/class-decorators';

// Here mostly as a placeholder.
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface IOngoingEffectSourceState extends IGameObjectState { }

@registerStateBase()
export class OngoingEffectSourceBase<T extends IOngoingEffectSourceState = IOngoingEffectSourceState> extends GameObject<T> {
    public constructor(game: Game, name = 'Framework effect') {
        super(game, name);
    }

    /**
     * Applies an effect which persists.
     */
    public persistent(propertyFactory: () => IOngoingEffectFactory<this>) {
        const properties = propertyFactory();
        this.addEffectToEngine(Object.assign({ duration: Duration.Persistent, zoneFilter: WildcardZoneName.Any }, properties));
    }

    /**
     * Applies an effect which lasts until the end of the attack.
     */
    public untilEndOfAttack(propertyFactory: () => IOngoingEffectFactory<this>) {
        const properties = propertyFactory();
        this.addEffectToEngine(Object.assign({ duration: Duration.UntilEndOfAttack, zoneFilter: WildcardZoneName.Any }, properties));
    }


    // /**
    //  * Applies an effect which lasts until the end of the Turn.  TODO still not used, should replace untilEndOfRound
    //  */
    // public untilEndOfTurn(propertyFactory: () => IOngoingEffectFactory<this>) {
    //     const properties = propertyFactory();
    //     this.addEffectToEngine(Object.assign({ duration: Duration.UntilEndOfTurn, zoneFilter: WildcardZoneName.Any }, properties));
    // }

    /**
     * Applies an effect which lasts until the end of the round.
     */
    public untilEndOfRound(propertyFactory: () => IOngoingEffectFactory<this>) {
        const properties = propertyFactory();
        this.addEffectToEngine(Object.assign({ duration: Duration.UntilEndOfRound, zoneFilter: WildcardZoneName.Any }, properties));
    }

    /**
     * Applies an effect which lasts while the source card of the effect is in play.
     */
    public whileSourceInPlay(propertyFactory: () => IOngoingEffectFactory<this>) {
        const properties = propertyFactory();
        this.addEffectToEngine(Object.assign({ duration: Duration.WhileSourceInPlay, zoneFilter: WildcardZoneName.Any }, properties));
    }


    /**
     * Applies a 'lasting effect' (SWU 7.7.3) which lasts until an event contained in the `until` property for the effect has occurred.
     * Examples of lasting effects include: “It gets +3/+0 for this attack,” (Surprise Strike, SOR #220) and “Bases can’t be healed for this phase”
     */
    public lastingEffect(propertyFactory: () => IOngoingEffectFactory<this>) {
        const properties = propertyFactory();
        this.addEffectToEngine(Object.assign({ duration: Duration.Custom, zoneFilter: WildcardZoneName.Any }, properties));
    }

    /**
     * Adds persistent/lasting/delayed effect(s) to the effect engine
     * @param {Object} properties properties for the effect(s), see {@link OngoingEffect}
     * @returns the effect(s) that were added to the engine
     */
    public addEffectToEngine(properties: IOngoingEffectFactory<this>): OngoingEffect<this>[] {
        const { ongoingEffect, ...propertiesWithoutEffect } = properties;

        if (Array.isArray(ongoingEffect)) {
            return ongoingEffect.map((factory) => this.game.ongoingEffectEngine.add(factory(this.game, this, propertiesWithoutEffect)));
        }
        return [this.game.ongoingEffectEngine.add(ongoingEffect(this.game, this, propertiesWithoutEffect))];
    }

    public removeEffectFromEngine(effects: OngoingEffect | OngoingEffect[]) {
        this.game.ongoingEffectEngine.unapplyAndRemove((effect) => Helpers.asArray(effects).includes(effect));
    }

    public removeLastingEffects() {
        this.game.ongoingEffectEngine.removeLastingEffects(this);
    }
}

// This class intentionally adds no logic.
// @registerState classes are terminal (cannot be further extended), but we still need
// a concrete, instantiable type for OngoingEffectSourceBase.
@registerState({ copyMode: 'shallow', autoInitialize: false })
export class OngoingEffectSource extends OngoingEffectSourceBase { }
