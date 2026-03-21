import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, GainLoreType, PlayType } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Sing Together 9 Each player draws 2 cards and gains 2 lore. If 2 or more characters sang this song, ready them. They can't quest for the rest of this turn.
export default class I2ISong extends SongCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '130_FAB',
            internalName: 'i2i',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Each player draws 2 cards and gains 2 lore. If 2 or more characters sang this song, ready them. They can\'t quest for the rest of this turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw((context) => ({ amount: 2, target: context.player })),
                AbilityHelper.immediateEffects.draw((context) => ({ amount: 2, target: context.player.opponent })),
                AbilityHelper.immediateEffects.gainLore((context) => ({ loreAmount: 2, type: GainLoreType.Other, target: context.player })),
                AbilityHelper.immediateEffects.gainLore((context) => ({ loreAmount: 2, type: GainLoreType.Other, target: context.player.opponent })),
                AbilityHelper.immediateEffects.conditional((context) => {
                    const playedEntry = this.cardsPlayedThisPhaseWatcher.getCurrentValue().find(
                        (entry) => entry.card === context.source && entry.playEvent.playType === PlayType.PlayFromHandSingTogether
                    );
                    const singers = playedEntry?.playEvent?.singers ?? [];
                    const singersCount = Array.isArray(singers) ? singers.length : 0;

                    return {
                        condition: () => singersCount >= 2,
                        onTrue: AbilityHelper.immediateEffects.sequential([
                            AbilityHelper.immediateEffects.ready({ target: singers }),
                            AbilityHelper.immediateEffects.forThisTurnCardEffect({
                                target: singers,
                                effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                            }),
                        ]),
                    };
                }),
            ])
        });
    }
}
