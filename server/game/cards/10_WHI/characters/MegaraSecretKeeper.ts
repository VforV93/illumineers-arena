import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MegaraSecretKeeper extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '86_WHI',
            internalName: 'megara_secret keeper',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I\'LL BE FINE] While there\'s a card under this character, she gets +1 <LORE>.',
            matchTarget: (card, context) => card === context.source && card.isCharacter() && card.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 1,
                moveCost: 0,
                singerValue: 0
            })
        });

        registrar.addTriggeredAbility({
            title: '[I\'LL BE FINE] Whenever this character is challenged, each opponent chooses and discards a card.',
            when: {
                onAttackDeclared: (event, context) => event.attack.targets.includes(context.source)
            },
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1
            }))
        });
    }
}
