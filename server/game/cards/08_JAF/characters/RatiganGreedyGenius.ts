import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsInkedThisTurnWatcher } from '../../../stateWatchers/CardsInkedThisTurnWatcher';


export default class RatiganGreedyGenius extends CharacterCard {
    private cardsInkedThisTurnWatcher: CardsInkedThisTurnWatcher;

    protected override getImplementationId() {
        return {
            id: '167_JAF',
            internalName: 'ratigan_greedy genius',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsInkedThisTurnWatcher = AbilityHelper.stateWatchers.cardsInkedThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TIME RUNS OUT] At the end of your turn, if you didn\'t put any cards into your inkwell this turn, banish this character.',
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    !this.cardsInkedThisTurnWatcher.playerInkedAnyCardThisTurn(context.player),
            },
            immediateEffect: AbilityHelper.immediateEffects.defeat(),
        });
    }
}
