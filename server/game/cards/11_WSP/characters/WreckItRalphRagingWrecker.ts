import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WreckItRalphRagingWrecker extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '103_WSP',
            internalName: 'wreck-it ralph_raging wrecker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[POWERED UP] This character gets +1<STRENGTH> for each card under him.',
            matchTarget: (card, context) => card === context.source && card.isCharacter() && card.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card) => {
                const cardsUnderCount = card.numberOfCardsUnder();

                return {
                    strength: cardsUnderCount,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0
                };
            })
        });

        registrar.addWhenDefeatedAbility({
            title: '[WHO\'S COMIN\' WITH ME?] When this character is banished, banish all characters with equal to or less <STRENGTH> than the <STRENGTH> he had in play.',
            immediateEffect: AbilityHelper.immediateEffects.defeat((context) => {
                const ralphStrength = context.event.lastKnownInformation?.strength ?? 0;
                const allCharacters = [
                    ...context.player.getPlayCharacters(),
                    ...context.player.opponent.getPlayCharacters()
                ];
                return {
                    target: allCharacters.filter((card) => card.getStrength() <= ralphStrength)
                };
            })
        });
    }
}
