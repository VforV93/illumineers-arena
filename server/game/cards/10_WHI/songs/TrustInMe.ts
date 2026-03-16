import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TrustInMe extends SongCard {
    protected override getImplementationId () {
        return {
            id: '95_WHI',
            internalName: 'trust in me',
        };
    }

    public override setupCardAbilities (registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Choose one: • Each opposing character gets -1 <LORE> until the start of your next turn. • Each opponent chooses and discards 2 cards.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Each opposing character gets -1 <LORE> until the start of your next turn']: AbilityHelper.immediateEffects.sequential((context) => {
                        const opposingCharacters = context.player.opponent.getPlayCharacters({ arena: ZoneName.Character });
                        return opposingCharacters.map((card) =>
                            AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                                activePromptTitle: 'Each opposing character gets -1 <LORE> until the start of your next turn.',
                                target: card,
                                targetPlayer: ctx.player,
                                effect: AbilityHelper.ongoingEffects.modifyStats({
                                    strength: 0,
                                    willpower: 0,
                                    lore: -1,
                                    moveCost: 0,
                                    singerValue: 0
                                })
                            }))
                        );
                    }),
                    ['Each opponent chooses and discards 2 cards']: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                        activePromptTitle: 'Each opponent chooses and discards 2 cards.',
                        target: context.player.opponent,
                        amount: 2
                    }))
                })
            })
        });
    }
}
