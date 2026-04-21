import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, GainLoreType, Subtype, WildcardRelativePlayer } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CharactersHealedThisPhaseWatcher } from '../../../stateWatchers/CharactersHealedThisPhaseWatcher';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Flavorful Cure\ At the start of your turn, if you have a Madrigal character in play, remove up to 2 damage from chosen character. \That Did the Trick\ {E} — If you removed damage from a character this turn, gain 1 lore.

export default class JulietaSArepas extends ItemCard {
    private charactersHealedThisPhaseWatcher: CharactersHealedThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '166_WIL',
            internalName: 'julieta\'s arepas',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar) {
        this.charactersHealedThisPhaseWatcher = AbilityHelper.stateWatchers.charactersHealedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[Flavorful Cure] At the start of your turn, if you have a Madrigal character in play, remove up to 2 damage from chosen character.',
            when: {
                onSetPhase: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.player.getPlayCharacters({
                        condition: (card) => card.hasSomeSubtype(Subtype.Madrigal),
                    }).length > 0,
                onTrue: AbilityHelper.immediateEffects.distributeHealingAmong({
                    amountToDistribute: 2,
                    canDistributeLess: true,
                    canChooseNoTargets: true,
                    controller: WildcardRelativePlayer.Any,
                    cardTypeFilter: CardType.Character,
                    maxTargets: 1,
                    isRemoving: true,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });

        registrar.addActionAbility({
            title: '[That Did the Trick] <EXERT> — If you removed damage from a character this turn, gain 1 lore.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => this.charactersHealedThisPhaseWatcher.playerHealedACharacter(context.player),
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: false }),
            })),
        });
    }
}
