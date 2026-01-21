import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, KeywordName, Subtype } from '../../../core/Constants';


import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class HeHurledHisThunderbolt extends SongCard {
    protected override getImplementationId () {
        return {
            id: '197_WHI',
            internalName: 'he hurled his thunderbolt',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Deal 4 damage to chosen character. Your Deity characters gain Challenger +2 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.damage({ amount: 4 }),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.player.getPlayCharacters({ subtype: Subtype.Deity }),
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 })
                    }))
                ])
            }
        });
    }
}

